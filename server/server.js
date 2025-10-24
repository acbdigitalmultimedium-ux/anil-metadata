import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { OpenAI } from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

const app = express()
const port = process.env.PORT || 8787

app.use(cors({ origin: '*' }))
app.use(express.json({limit:'12mb'}))

app.get('/health',(req,res)=>res.json({ok:true,name:'anil-metadata-server'}))

function simpleGenerate(name, controls){
  const base = name.replace(/[_\-]/g,' ').replace(/\.[a-z0-9]+$/i,'').trim()
  const title = (controls.prefix?controls.prefix+' ':'') + base + (controls.suffix?' '+controls.suffix:'')
  const words = base.toLowerCase().replace(/[^a-z0-9\s]/g,'').split(/\s+/).filter(Boolean)
  const uniq = Array.from(new Set(words))
  const kws = uniq.slice(0, controls.kwCount || 25)
  const desc = `Flat ${controls.imageType} — ${base}. Commercial-use, clean lines, no gradients.`
  return { title: title.slice(0,controls.titleLen||80), description: desc, keywords: kws }
}

async function llmGenerate(items, controls, keys){
  const out=[]
  const useOpenAI = !!keys.openai
  const useGoogle = !!keys.google
  let oa=null, gem=null
  if(useOpenAI){ oa = new OpenAI({apiKey:keys.openai}) }
  if(useGoogle){ gem = new GoogleGenerativeAI(keys.google) }

  for(const it of items){
    const prompt = `Create metadata for a stock-friendly ${controls.imageType}. Return JSON with fields title, description, keywords (max ${controls.kwCount}).
Apply prefix "${controls.prefix}" and suffix "${controls.suffix}" to the title if provided. Avoid negative words.`
    try{
      if(useOpenAI){
        const r = await oa.chat.completions.create({
          model:'gpt-4o-mini',
          messages:[{role:'user',content: prompt + '\nFilename: '+it.name}],
          response_format:{type:'json_object'}
        })
        const data = JSON.parse(r.choices[0].message.content)
        out.push({ id: it.id, ...data })
        continue
      }
      if(useGoogle){
        const model = gem.getGenerativeModel({model:'gemini-1.5-flash'})
        const r = await model.generateContent([prompt+`\nFilename: ${it.name}`])
        const txt = r.response.text()
        const json = JSON.parse(txt.match(/\{[\s\S]*\}$/)[0])
        out.push({ id: it.id, ...json })
        continue
      }
      out.push({ id: it.id, ...simpleGenerate(it.name, controls) })
    }catch(e){
      console.error('LLM error', e.message)
      out.push({ id: it.id, ...simpleGenerate(it.name, controls) })
    }
  }
  return out
}

app.post('/generate', async (req,res)=>{
  const { items, controls } = req.body || {}
  if(!Array.isArray(items)) return res.status(400).json({error:'items[] required'})
  const keys = {
    openai: req.headers['x-openai-key'] || process.env.OPENAI_API_KEY || '',
    google: req.headers['x-google-key'] || process.env.GOOGLE_API_KEY || ''
  }
  const list = await llmGenerate(items, controls||{}, keys)
  res.json({ items: list })
})

app.listen(port, ()=>console.log('Server on http://localhost:'+port))