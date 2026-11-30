import { useEffect, useState } from 'react'
import * as apiService from './apiService/api'
import './App.css'

export default function App() {

  const [cont, setCont] = useState(0)

  useEffect(() => {
    apiService.getActiveDates();
  }, [cont]);


  return (
    <>

    </>
  )
}
