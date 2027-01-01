import React, {useLayoutEffect, useRef, useState} from 'react'
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame,
  delayRender, continueRender, cancelRender} from 'remotion'
import {decisionFrame} from '../../public/decision.js'
import {colors} from '../../tokens.json'

function Decisions({examples,subject}) {
  const frame=useCurrentFrame()
  const art=useRef(null)
  const [handle]=useState(()=>delayRender('Decision lettering'))
  useLayoutEffect(()=>{
    Promise.all([['Newsreader','news'],['DM','sans']].map(async ([family,file])=>{
      const face=new FontFace(family,'url('+staticFile(file+'.woff2')+')',{weight:'200 800'})
      await face.load()
      document.fonts.add(face)
    })).then(()=>continueRender(handle)).catch(cancelRender)
  },[handle])

  // Hold the question and the paper still. Change the drawing at the handoff.
  const cut=156, second=frame>=cut
  const sample=examples[second?1:0]
  const local=frame-(second?cut:0)
  useLayoutEffect(()=>{
    decisionFrame(art.current,(local-12)*1000/24)
  },[local,second])

  return <AbsoluteFill style={{background:colors.paper,color:colors.ink,padding:'95px 74px 70px',fontFamily:'Newsreader'}}>
    <div style={{fontSize:93,lineHeight:1.04,fontWeight:455,letterSpacing:'-.049em',textWrap:'balance'}}>{subject.replace('an agent','an\u00a0agent')}</div>
    <div key={sample.key} ref={art} style={{position:'absolute',top:344,left:68,width:944}}
      dangerouslySetInnerHTML={{__html:sample.art}}/>
    <div style={{position:'absolute',top:959,left:74,right:68,fontSize:49,fontWeight:430,
      lineHeight:1.19,letterSpacing:'-.03em',textWrap:'pretty'}}>“{sample.quote}”</div>
    <div style={{position:'absolute',left:74,right:74,bottom:66,display:'flex',
      justifyContent:'space-between',fontFamily:'DM',fontSize:32,color:colors.muted}}>
      <span>{sample.label}</span><span>Nik Patel</span>
    </div>
  </AbsoluteFill>
}

registerRoot(()=> <Composition id="Decisions" component={Decisions} width={1080} height={1350} fps={24} durationInFrames={288}/>)
