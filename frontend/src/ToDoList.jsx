import { useState, useEffect } from "react";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function ToDoList() {

  // Store tasks from the database
  const [tasks, setTasks] = useState([]);

  // Store the user's input
  const [newTask, setNewTask] = useState("");

  // Runs once when the page loads
  useEffect(() => {
    fetchTasks();
  }, []);

  // Get all tasks from FastAPI
  async function fetchTasks() {
    try {
      const response = await axios.get(`${API_URL}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  }

  // Handle input changes
  function handleInputChange(event) {
    setNewTask(event.target.value);
  }

  // Add a task to the database
  async function addTask() {
    if (newTask.trim() === "") return;

    try {
      await axios.post(`${API_URL}/tasks`, {
        title: newTask.trim(),
      });

      setNewTask("");
      fetchTasks(); // Reload tasks
    } catch (error) {
      console.error("Error adding task:", error);
    }
  }

  // Delete a task from the database
  async function deleteTask(id) {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      fetchTasks(); // Reload tasks
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  }

  // Move task up (Frontend only)
  function moveTaskUp(index) {
    if (index > 0) {
      const updatedTasks = [...tasks];

      const temp = updatedTasks[index - 1];
      updatedTasks[index - 1] = updatedTasks[index];
      updatedTasks[index] = temp;

      setTasks(updatedTasks);
    }
  }

  // Move task down (Frontend only)
  async function moveTaskDown(index) {
    if (index < tasks.length - 1) {
      const updatedTasks = [...tasks];

      const temp = updatedTasks[index + 1];
      updatedTasks[index + 1] = updatedTasks[index];
      updatedTasks[index] = temp;

      setTasks(updatedTasks);
    }
  }

  return (
    <div className="to-do-list">
      <h1>To-Do List</h1>

      <div>
        <input
          type="text"
          placeholder="Enter a task..."
          value={newTask}
          onChange={handleInputChange}
        />

        <button
          className="add-button"
          onClick={addTask}
        >
          Add
        </button>
      </div>

      <ol>
        {tasks.map((task, index) => (
          <li key={task.id}>
            <span className="text">{task.title}</span>

            <button
              className="delete-button"
              onClick={() => deleteTask(task.id)}
            >
              Delete
            </button>

            <button
              className="move-button"
              onClick={() => moveTaskUp(index)}
            >
              ⬆️
            </button>

            <button
              className="move-down-button"
              onClick={() => moveTaskDown(index)}
            >
              ⬇️
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default ToDoList;