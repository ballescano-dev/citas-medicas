import { useEffect, useState } from 'react'
import * as apiService from './apiService/api'
import './App.css'
import Login from './login/login';

export default function App() {

  const [cont, setCont] = useState(0)

  useEffect(() => {
    apiService.getActiveDates();

    // login({'username': 'abc', 'password': '1234'});
    // const register = async (data) => {
    //   const body = {
    //     'username': data.username,
    //     'password': data.password,
    //     'date': data.date,
    //     'email': data.email,
    //     'name': data.name,
    //     'lastname': data.lastname,
    //     'phone': data.phone
    //   };
    //   const response = await apiService.register(body);
    //   console.log(response);
    // }

    // try {
    //   if (!localStorage.getItem('access_token')) {
    //     console.log(register({'username': 'abc', 'password': '1234', 'date': '26/03/2006', 'name': 'Ángel', 'lastname': 'BC', 'phone': '600000000', 'email': 'angel.ballesteros@alumno.joyfe.es'}));
    //     console.log(login({'username': 'abc', 'password': '1234'}));
    //   }
    // } catch (error) {
    //   console.error(error);
    // }

  }, [cont]);


  return (
    <>

    </>
  )
}

export async function login(data) {
  try {
    const body = {
      'username': data.username,
      'password': data.password
    }
    const response = await apiService.login(JSON.stringify(body));
    localStorage.setItem('access_token', response.access_token);
  } catch (error) {
    console.error(error);
  }
}
