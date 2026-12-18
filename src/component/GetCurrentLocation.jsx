import {useState} from 'react'

const GetCurrentLocation = () => {
const [location,setlocation] =useState(null);
const [error,seterror] = useState(null);

//  Event Handler
    function handleGetLocation(){
          seterror(null);

        //   GeoLocation API
        navigator.geolocation.getCurrentPosition(

            // Success Callback
            (position)=>{
                setlocation({
                     longitude : position.coords.longitude,
                     latitude : position.coords.latitude,
                     accuracy: position.coords.accuracy,
                     speed: position.coords.altitude
                    
            });
               seterror(null); 
            },
            // Error Handling
            // Error Callback
            (error)=>{
                if(error.code === 1){
                    seterror("Permission_denied")
                }else if(error.code === 2){
                    seterror("Position Unavailable")
                }else if(error.code === 3){
                    seterror("Timeout Message")
                } 
            },

            // Geolocation Options
            {
                enableHighAccuracy : true,
                timeout : 10000,
                maximumAge: 0
            }
        );
    }
    
  return (
    <div>
        <div>
         {/* Conditional Rendering  */}
            {error ?(<p>{error}</p>
            ):location?(
                 <ul>
                <li>Longitude:{location.longitude}</li>
                <li>Latitude:{location.latitude}</li>
                <li>Accuracy:{ location.accuracy.toFixed(2)} Meter</li>
                <li>Speed : {location.speed ??"unavailable"}</li>
            </ul>  
             ):
            (<p>Location not found</p>)}
           
        </div>
        
      <button onClick={handleGetLocation}>Get My Location</button>
    </div>
  )

}
export default GetCurrentLocation
