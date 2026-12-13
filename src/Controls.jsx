import React from 'react'

const shapes={
 'Zoom in':'M5 12h14M12 5v14',
 'Zoom out':'M5 12h14',
 Reset:'M4 10a8 8 0 1 1 1.6 7M4 4v6h6',
 'Previous part':'M15 5l-7 7 7 7',
 'Next part':'M9 5l7 7-7 7',
 Expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 Collapse:'M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6',
 'Reset sprite':'M6 6l12 12M6 18L18 6',
 'Flip device':'M5 8c1.7-1.1 4.2-1.7 7-1.7 5.5 0 10 2.6 10 5.7s-4.5 5.7-10 5.7S2 15.1 2 12m3-8v4h4M12 3v18',
 'Change sprite':'M3.5 5.5h17v13h-17zM4 16l5-5 4 4 2-2 5 5M15 9h1'
}
export function Control({name,children,...props}){
 return <button type="button" title={name} aria-label={name} {...props}>
  <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={shapes[name]}/></svg>
  {children}
 </button>
}
