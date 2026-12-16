
import { useState, useEffect } from "react";
import api from "./api";

function ToDoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  // Editing states
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  // Get tasks from the database
  async function fetchTasks() {
    try {
      const response = await api.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  }

  // Add a task
  async function addTask() {
    if (newTask.trim() === "") return;

    try {
      await api.post("/tasks", {
        title: newTask.trim(),
      });

      setNewTask("");
      await fetchTasks();
    } catch (error) {
      console.error("Error adding task:", error);
    }
  }

  // Delete a task
  async function deleteTask(id) {
    try {
      await api.delete(`/tasks/${id}`);
      await fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  }

  // Save the new task order in PostgreSQL
  async function saveTaskOrder(updatedTasks) {
    try {
      await api.put("/tasks/reorder", {
        task_ids: updatedTasks.map((task) => task.id),
      });

      setTasks(updatedTasks);
    } catch (error) {
      console.error("Error saving task order:", error);
      alert("Could not save the new task order.");
      await fetchTasks();
    }
  }

  // Move task up
  async function moveTaskUp(index) {
    if (index <= 0) return;

    const updatedTasks = [...tasks];

    [updatedTasks[index - 1], updatedTasks[index]] =
      [updatedTasks[index], updatedTasks[index - 1]];

    await saveTaskOrder(updatedTasks);
  }

  // Move task down
  async function moveTaskDown(index) {
    if (index >= tasks.length - 1) return;

    const updatedTasks = [...tasks];

    [updatedTasks[index + 1], updatedTasks[index]] =
      [updatedTasks[index], updatedTasks[index + 1]];

    await saveTaskOrder(updatedTasks);
  }

  // Start editing a task
  function startEditing(task) {
    setEditingTaskId(task.id);
    setEditedTitle(task.title);
  }

  // Save edited title in PostgreSQL
  async function saveEdit(task) {
    const title = editedTitle.trim();

    if (title === "") {
      alert("Task title cannot be empty.");
      return;
    }

    try {
      const response = await api.put(`/tasks/${task.id}`, {
        title: title,
        completed: task.completed,
      });

      setTasks((previousTasks) =>
        previousTasks.map((item) =>
          item.id === task.id ? response.data : item
        )
      );

      setEditingTaskId(null);
      setEditedTitle("");
    } catch (error) {
      console.error("Error updating task:", error);
      alert("Could not update the task.");
    }
  }

  // Mark a task as complete or undo completion
async function toggleTask(task) {
  try {
    const response = await api.put(`/tasks/${task.id}`, {
      title: task.title,
      completed: !task.completed,
    });

    setTasks((previousTasks) =>
      previousTasks.map((item) =>
        item.id === task.id ? response.data : item
      )
    );
  } catch (error) {
    console.error("Error updating task completion:", error);
    alert("Could not update task completion.");
  }
}
  

  // Cancel editing
  function cancelEdit() {
    setEditingTaskId(null);
    setEditedTitle("");
  }

  return (
    <div className="to-do-list">
      <h1>To-Do List</h1>

      <div>
        <input
          type="text"
          placeholder="Enter a task..."
          value={newTask}
          onChange={(event) => setNewTask(event.target.value)}
        />

        <button className="add-button" onClick={addTask}>
          Add
        </button>
      </div>

      <ol>
        {tasks.map((task, index) => (
          <li key={task.id}>
            {editingTaskId === task.id ? (
              <>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(event) =>
                    setEditedTitle(event.target.value)
                  }
                />

                <button onClick={() => saveEdit(task)}>
                  Save
                </button>

                <button onClick={cancelEdit}>
                  Cancel
                </button>
              </>
            ) : (
              <>
<input
  type="checkbox"
  checked={Boolean(task.completed)}
  onChange={() => toggleTask(task)}
/>

<span className={task.completed ? "text completed" : "text"}>
  {task.title}
</span>

                <button onClick={() => startEditing(task)}>
                  Edit
                </button>

                <button
                  className="delete-button"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>

                <button
                  className="move-button"
                  onClick={() => moveTaskUp(index)}
                  disabled={index === 0}
                >
                  ⬆️
                </button>

                <button
                  className="move-down-button"
                  onClick={() => moveTaskDown(index)}
                  disabled={index === tasks.length - 1}
                >
                  ⬇️
                </button>
              </>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default ToDoList;
