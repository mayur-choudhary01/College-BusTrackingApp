import {useState,useEffect,useMemo} from 'react'

import L from 'leaflet'
import { Marker,Popup } from 'react-leaflet';
import FollowBus from './FollowBus';




function getIntermediatePosition(start,end,progress){
    const lat = start[0] + (end[0] - start[0]) * progress;
    const lng = start[1] + (end[1] - start[1]) * progress;
    return [lat,lng]

}
const SmoothMovePrac = ({customIcon ,roadCoordinates =[] }) => {
    // const busRoute =[
    //     [22.7196, 75.8577],
    //     [22.7200, 75.8580],
    //     [22.7205, 75.8585],
    //     [22.713833,75.869309],
    //     [22.7210, 75.8590],
    //     [22.7215, 75.8595],
 
    // ];
    const [index,setIndex] = useState(0);
    const [isMoving,setIsmoving] = useState(false)
    const [busPosition,setBusPosition] = useState(null)

    //  Kilo Meter finder  
    // Straight-line distance
// const collegePosition = [22.75728, 75.86855];

// const destinationDistance = busPosition
//     ? L.latLng(busPosition).distanceTo(
//         L.latLng(collegePosition)
//       )
//     : null;

// const distanceInKm = destinationDistance !== null
//     ? (destinationDistance / 1000).toFixed(2)
//     : null;

//  Total road distance
  const totalDistance = useMemo(()=>{
      let total = 0;
    for(let i=0;i<roadCoordinates.length-1;i++){
          total += L.latLng(roadCoordinates[i])
        .distanceTo(L.latLng(roadCoordinates[i + 1]))
    }
    return total

  },[roadCoordinates])
  const totalDistanceInKm = (totalDistance / 1000).toFixed(2);
    useEffect(() => {
        if (roadCoordinates.length > 0) {
            setBusPosition(roadCoordinates[0]);
        }
    }, [roadCoordinates]);


    // 3. Remaining road distance 
    const nextPoint = roadCoordinates[index + 1];

const distanceToNextPoint = busPosition && nextPoint
    ? L.latLng(busPosition).distanceTo(
        L.latLng(nextPoint)
      )
    : 0;

    let remaining = distanceToNextPoint;
    for(let i = index+1;i<roadCoordinates.length-1;i++){
        remaining += L.latLng(roadCoordinates[i])
            .distanceTo(L.latLng(roadCoordinates[i+1]));
    }
    let remainingKm = (remaining/1000).toFixed(2);


    const start = roadCoordinates[index];
    const end = roadCoordinates[index+1];


       
                    // to find current segment ki distance in metres.
        const distance = start && end ? L.latLng(start).distanceTo(L.latLng(end)):0;
        // speed
        const Speed = 190;
        // time in millisecond
        const duration = distance>0 ?(distance / Speed) * 1000:1;

        useEffect(()=>{
            if (!isMoving || !start || !end) return;
            const startTime = performance.now();
            let animationid;
            function animate(currentTime){

                const elapsed = currentTime - startTime;

                const progress = Math.min(elapsed/duration,1)

                 const newPosition = getIntermediatePosition(
                start,
                end,
                progress
            );

                setBusPosition(newPosition);

                if(progress<1){
                    animationid=  requestAnimationFrame(animate);
                }else{
                    if (index < roadCoordinates.length - 2) {
                        setIndex(prev => prev + 1);
                    }else{
                        setIsmoving(false);
                    }
                }
            
            }
                animationid = requestAnimationFrame(animate)
            return ()=>{
                cancelAnimationFrame(animationid);
            }
        },[isMoving,index,roadCoordinates]) 

        function handleMove(){
            if(isMoving) return;
            
            if(index>=roadCoordinates.length-1){
                setBusPosition(roadCoordinates[0]);
                setIndex(0);
            }
            
            setIsmoving(true);
        }
        function handleReset(){

            setIsmoving(false);
            setIndex(0);
              if (roadCoordinates.length > 0) {
            setBusPosition(roadCoordinates[0]); 
        }
        }
        
         return (
     <div  style={{
    position: "fixed",
    top: "70px",
    left: "130px",
    zIndex: 1000,
    display: "flex",
    flexWrap: "wrap",
    gap: "4px",
  }}>
    {/* {console.log(distanceInKm,"Km")} */}
        {busPosition !== null && (
            <>
                <Marker position={busPosition} icon={customIcon}>
                    <Popup>College Bus</Popup>
                </Marker>

                <FollowBus
                    position={busPosition}
                    isTracking={isMoving}
                />
            </>
        )}


        <button
            onClick={handleMove}
            disabled={isMoving || roadCoordinates.length < 2}
        >
            Start Bus
        </button>

        <button onClick={handleReset}>
            Reset
        </button>
        <h2 style={{color:'white',
                    backgroundColor:'darkblue',
                    padding:5,
                    borderRadius:10}}> {remainingKm}Km</h2>
<h3 style={{color:'white',
                    backgroundColor:'darkblue',
                    padding:5,
                    borderRadius:10}}>Total Route: {totalDistanceInKm} Km</h3>

    </div>
    
  )
}

export default SmoothMovePrac
