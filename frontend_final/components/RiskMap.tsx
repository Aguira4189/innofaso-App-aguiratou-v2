"use client";
import React from "react";

export default function RiskMap({zones,onSelect}:{zones:any[],onSelect:(z:any)=>void}) {
  return (
    <div style={{width:"100%",height:560,background:"#0b1220",borderRadius:8,padding:12,overflow:"auto"}}>
      {zones.map(z=>(
        <div key={z.code} onClick={()=>onSelect(z)} style={{display:"inline-block",margin:6,padding:10,borderRadius:6,background:z.status==="N2"?"#EF4444":"#0b1220",cursor:"pointer"}}>
          <div style={{color:"#fff",fontWeight:600}}>{z.name}</div>
          <div style={{color:"#9CA3AF",fontSize:12}}>{z.last ?? "-"}</div>
        </div>
      ))}
    </div>
  );
}
