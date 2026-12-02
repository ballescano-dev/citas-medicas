import { useEffect } from 'react';
import { TOKEN } from './config';
import Login from './login/login';
import { Home } from './home/home';

export default function App() {
  function validateToken() {
    return TOKEN ? <Home/> : <Login/>;
  }

  useEffect(() => {
    validateToken();
  }, []);

  // return (<><Header/></>);
}
