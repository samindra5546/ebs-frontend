import React from 'react'
import { DataLoader } from '../../assets'

const CommonDataLoader = () => {
  return (
    <div style={{width:"100%",display:"flex", justifyContent:"center", alignItems:"center", }}>
        <img src={DataLoader} alt="" width="130px" height="110px"/>
    </div>
  )
}

export default CommonDataLoader