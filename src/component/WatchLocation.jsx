import {useState,useRef,useEffect} from 'react'

const WatchLocation = () => {
       const watchIdRef = useRef(null)
       const [location ,setlocation] = useState(null) 
       const [message ,setmessage] = useState(null)
       const [error,seterror] = useState(null)
    // const [watchID , setwatchID] = useState(0)
    // event handler

    function handleWatchLocation(){ 
//  Geolocation API watchPosition() 

// agar pahle se chal rha to dobara na chale
            if(watchIdRef.current !== null)return;

        watchIdRef.current = navigator.geolocation.watchPosition(
            

         
            // success callback
            (position)=>{
               
                setlocation({
                     longitude : position.coords.longitude,
                latitude : position.coords.latitude,
                
                })
                console.log("longitude"+ position.coords.longitude),
                console.log("latitude "+ position.coords.latitude)

            },
            // error callback
            (error)=>{
                navigator.geolocation.clearWatch(watchIdRef.current);
                         watchIdRef.current = null;
                if(error.code === 1){
                    seterror("permission_denied")
                    setmessage("permission denied")
                }else if(error.code === 2){
                    seterror("position_unavailable")
                            setmessage("Tracking Failed");

                }else if(error.code === 3){
                    seterror("timeout")
                            setmessage("Tracking Failed");

                }
            },
            // options
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge :0
            }
        );
        setmessage("Tracking Active");

        // console.log(watchID)
         // clear Watch 
        //  setwatchID(watchID);
    }
    function handleStopWatching(){

        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;  
        setmessage("Tracking Stoped")
    
    }

    useEffect(()=>{
        return ()=>{
            

        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
       
        
        console.log("component is unMounted")
    
    }
        
    },[])
    
  return (
    <div>
        {error && <p>{error}</p>}
        <h2>{message??"Tracking is not Started"}</h2>
      {
        location?(
            <ul>
                
                <li>longitude:{location.longitude}</li>
                <li>latitude:{location.latitude}</li>
            </ul>
        ):(<p>location not found</p>)
      }
      <button onClick={handleWatchLocation}>Start Watching</button><br/>
      <button onClick={handleStopWatching}>Stop Watching</button>
    </div>
  )
}

export default WatchLocation
