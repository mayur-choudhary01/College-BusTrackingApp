import {useEffect, useState} from 'react'
import {useMap} from 'react-leaflet'
const FollowBus = ({position}) => {
  
  const [isFollowing,setIsFollowing] = useState(true);
  
      const map = useMap();

      useEffect(() => {
    if (!isFollowing || !position) return;

    map.panTo(position);

}, [map, isFollowing, position]);
    return (
      <div>

        <button onClick={()=>setIsFollowing(prev=>!prev)}
         
        >  {isFollowing ? 'Stop Following' : 'Follow Bus'}</button>
      </div>
    )
  
}

 
// Interpolation paractise

// const start = [22.7196, 75.8577];
//     const end = [22.7200, 75.8580];
//      const progress = 0.5;

// // getIntermediatePosition(start, end, 0);
// // getIntermediatePosition(start, end, 0.5);
// // getIntermediatePosition(start, end, 1);
// for (let progress = 0; progress <= 1; progress += 0.1) {
//     console.log(
//         getIntermediatePosition(start, end, progress)
//     );
// }

export default FollowBus
