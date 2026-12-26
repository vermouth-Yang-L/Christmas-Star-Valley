import * as T from 'three'
export function engine(canvas){
  const phone=document.body.classList.contains('pocket')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:!phone})
  if(!gl)return null
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new T.Scene()
  const foreground=new T.Scene()
  const camera=new T.PerspectiveCamera(48,1,.05,260)
  const low=phone||matchMedia('(max-width:700px)').matches||navigator.hardwareConcurrency<5
  let slow=false, slowFrames=0
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    const ratio=slow?1:low?1.35:1.65
    const maxPixels=phone?(slow?340000:790000):slow?1100000:2500000
    renderer.setPixelRatio(Math.min(ratio,devicePixelRatio,Math.sqrt(maxPixels/(w*h))))
    renderer.setSize(w,h,false)
  }
  resize()
  window.addEventListener('resize',resize)
  return {
    renderer, scene, foreground, camera, low,
    get slow(){return slow},
    measure(elapsed){
      if(slow)return
      slowFrames=elapsed>.062?slowFrames+1:Math.max(0,slowFrames-2)
      if(slowFrames>=26){
        slow=true
        resize()
      }
    },
    render(celebrating){
      renderer.render(scene,camera)
      if(!celebrating)return
      renderer.autoClear=false
      renderer.render(foreground,camera)
      renderer.autoClear=true
    },
    destroy(){
      window.removeEventListener('resize',resize)
      renderer.dispose()
    }
  }
}
