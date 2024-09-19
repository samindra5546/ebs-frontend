import React from 'react'

export default function Loading() {
  return (
    <div className='w-100 d-flex justify-content-center align-items-center gap-3 p-3 text-center'>

      <div className="spinner-border text-primary" role="status">
      </div>

      <span className="d-inline-block p-1" style={{ fontSize: '16px', color: "var(--primary)" }}>
        Loading...
      </span>
    </div>
  )
}