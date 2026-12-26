const paths={
 view:'M2 7h5l2-3h6l2 3h5v13H2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 10h.2',
 menu:'M4 6h16M4 12h16M4 18h16',
 fly:'M2 13l8-4 1-6q1-2 2 0l1 6 8 4v2l-8-1v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 1z',
 land:'M2 21h20M12 3v13m-6-6 6 6 6-6',
 rush:'M5 12l7-8 7 8M5 20l7-8 7 8',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
 step:'M4 20h16M9 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M4 10l6-2 4 4 5-1M11 9l-1 5-5 3M10 14l5 1 2 5',
 jump:'M3 10l6-3 5 3 7-7M11 9l-2 5-6 1M9 14l6 2-1 5M8 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 seat:'M3 10v6h18v-6M5 9V4h14v5M5 13h14M6 16v4m12-4v4',
 star:'M11 2Q10 11 2 12q8 1 9 10 1-9 9-10-8-1-9-10ZM19 2v6m-3-3h6',
 hit:'M12 1v6m0 10v6M1 12h6m10 0h6M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 12h.01',
 aim:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 gear:'M5 17 19 3h2v4L8 20m-5-7 8 8m-5-3-4 4M4 4l5 4m6 7 6 6m-4-1 4-4',
 gift:'M3 9h18v4H3Zm2 4v8h14v-8M12 9v12M12 9Q4 9 6 4q3-4 6 5 3-9 6-5 2 5-6 5Z',
 back:'M10 5l-7 7 7 7M3 12h17',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4 0-2-4M18 18l-2-4h4M4 14h4l-2 4M18 6l-2 4h4',
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zm7-2v16m6 2V5',
 pause:'M6 4h3v16H6zm9 0h3v16h-3z',
 bell:'M4 18h16l-2-4v-4a6 6 0 1 0-12 0v4zM10 21h4M12 2v2'
}
export const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
