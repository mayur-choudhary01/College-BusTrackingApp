import {useEffect} from 'react'
import {useMap} from 'react-leaflet'

function InvalidateMapSize({showMap,setShowMap}) {
 
    
      const map = useMap();

      useEffect(()=>{

        if(showMap){
        const timer = setTimeout(()=>{
              map.invalidateSize();
            },1000)
            return ()=>{
              clearTimeout(timer);
              // console.log("timer is clear ")
            }
        }
      },[showMap,map]);

      return (
       <div>
           <button  onClick={()=>setShowMap(!showMap)}
   style={{position:'fixed'}}>toggle map</button>
   
        </div>
      )
  
}

export default InvalidateMapSize
