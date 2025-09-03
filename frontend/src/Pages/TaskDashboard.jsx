import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Fetch tasks on component mount
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in to view tasks');
          navigate('/login');
          return;
        }

        const response = await axios.get('/api/tasks', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setTasks(response.data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch tasks. Please try again.');
      }
    };

    fetchTasks();
  }, [navigate]);

  // Add a new task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) {
      setError('Task description cannot be empty');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to add tasks');
        navigate('/login');
        return;
      }

      const response = await axios.post('/api/tasks', { description: newTask }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks([...tasks, response.data]);
      setNewTask('');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add task. Please try again.');
    }
  };

  // Delete a task
  const handleDeleteTask = async (id) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to delete tasks');
        navigate('/login');
        return;
      }

      await axios.delete(`/api/tasks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(tasks.filter((task) => task._id !== id));
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task. Please try again.');
    }
  };

  // Mark task as completed
  const handleToggleComplete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to update tasks');
        navigate('/login');
        return;
      }

      const task = tasks.find((t) => t._id === id);
      const response = await axios.patch(`/api/tasks/${id}`, { completed: !task.completed }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(tasks.map((t) => (t._id === id ? response.data : t)));
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task. Please try again.');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token'); // Clear token
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-100 py-8">
      <div className="w-full max-w-2xl bg-white p-6 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Task Dashboard</h2>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {/* Add Task Form */}
        <div className="mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter a new task"
            />
            <button
              onClick={handleAddTask}
              className="bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-600 transition"
            >
              Add Task
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        {/* Task List */}
        {tasks.length === 0 ? (
          <p className="text-gray-600 text-center">No tasks yet. Add a task to get started!</p>
        ) : (
          <ul className="space-y-4">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleComplete(task._id)}
                    className="h-5 w-5 text-blue-500 focus:ring-blue-500"
                  />
                  <span
                    className={`${
                      task.completed ? 'line-through text-gray-500' : 'text-gray-800'
                    }`}
                  >
                    {task.description}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteTask(task._id)}
                  className="text-red-500 hover:text-red-700 font-semibold"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dashboard;