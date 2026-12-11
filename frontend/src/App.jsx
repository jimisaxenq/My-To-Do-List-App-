
import { useState } from "react";
import ToDoList from "./ToDoList.jsx";
import AuthForm from "./AuthForm.jsx";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("access_token"))
  );

  function handleLogout() {
    localStorage.removeItem("access_token");
    setIsLoggedIn(false);
  }

  if (!isLoggedIn) {
    return (
      <AuthForm onLogin={() => setIsLoggedIn(true)} />
    );
  }

  return (
    <>
      <button onClick={handleLogout}>Logout</button>
      <ToDoList />
    </>
  );
}

export default App;
