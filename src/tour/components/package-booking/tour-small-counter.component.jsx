import React from 'react'

export const TourSmallCounter = ({ formWatch, travelerType, append, remove }) => {
  const handleAdd = (travelerType) => {
    const travelerInfo = {
      travelerType: travelerType
    }

    console.log('📢[tour-small-counter.component.jsx:17]: travelerInfo: ', travelerInfo)
    const appendVal = append(travelerInfo)
    console.log('📢[tour-small-counter.component.jsx:11]: appendVal: ', appendVal)
    console.log('📢[tour-small-counter.component.jsx:18]: formWatch: ', formWatch)
  }

  // const handleRemove = (travelerType) => {
  //   console.log(travelerType)
  // }

  return (
    <div className="d-flex gap-3">
      {/* <div>
        <button className="btn btn-primary shadow btn-xs sharp btn-circle" onClick={() => handleRemove(travelerType)}>
          <i className="fa-solid fa-minus" />
        </button>
      </div> */}
      <div>{formWatch?.travelerInformation?.filter((traveler) => traveler?.travelerType === travelerType).length}</div>
      <div>
        <button className="btn btn-primary shadow btn-xs sharp btn-circle" onClick={() => handleAdd(travelerType)}>
          <i className="fa-solid fa-plus" />
        </button>
      </div>
    </div>
  )
}
