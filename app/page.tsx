"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Snackbar,
  Alert,
  FormHelperText,
} from "@mui/material";

import {
  DateTimePicker,
  LocalizationProvider,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import AlarmIcon from "@mui/icons-material/Alarm";

interface Task {
  id: number;
  title: string;
  dateTime: string;
  completed: boolean;
  alarmed?: boolean;
}

export default function TodoTable() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [dateTime, setDateTime] = useState<Dayjs | null>(dayjs());
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [snackbar, setSnackbar] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<{ from: Dayjs | null; to: Dayjs | null }>({
    from: null,
    to: null,
  });
  const [errors, setErrors] = useState({ title: "", dateTime: "" });
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);

  // Load tasks from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("tasks");
    if (stored) setTasks(JSON.parse(stored));
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Alarm check
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      tasks.forEach((task) => {
        const taskTime = new Date(task.dateTime);
        if (!task.completed && !task.alarmed && taskTime <= now) {
          const sound = new Audio("/alarm.mp3");
          sound.play();
          setSnackbar(true);
          setTimeout(() => sound.pause(), 30000);
          setTasks((prev) =>
            prev.map((t) => (t.id === task.id ? { ...t, alarmed: true } : t))
          );
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [tasks]);

  // Add Task with inline validation
  const addTask = (e: FormEvent) => {
    e.preventDefault();
    let valid = true;
    const newErrors = { title: "", dateTime: "" };

    if (!title.trim()) {
      newErrors.title = "Please enter a task title.";
      valid = false;
    }

    if (!dateTime) {
      newErrors.dateTime = "Please select date & time.";
      valid = false;
    } else if (dayjs(dateTime).isBefore(dayjs())) {
      newErrors.dateTime = "Date & time cannot be in the past.";
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    const task: Task = {
  id: Date.now(),
  title: title.trim(),
  dateTime: dateTime ? dateTime.toISOString() : dayjs().toISOString(),
  completed: false,
  alarmed: false,
};

    setTasks((prev) => [...prev, task]);
    setTitle("");
    setDateTime(dayjs());
    setErrors({ title: "", dateTime: "" });
  };

  const deleteTask = (id: number) => setDeleteTaskId(id);

  const confirmDelete = () => {
    if (deleteTaskId !== null) {
      setTasks(tasks.filter((t) => t.id !== deleteTaskId));
      setDeleteTaskId(null);
    }
  };

  const cancelDelete = () => setDeleteTaskId(null);

  const toggleComplete = (id: number) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));

  const handleEditSave = () => {
    if (!editTask) return;
    setTasks(tasks.map((t) => (t.id === editTask.id ? editTask : t)));
    setOpenEdit(false);
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === "completed" && !task.completed) return false;
    if (statusFilter === "pending" && task.completed) return false;
    if (dateFilter.from && dayjs(task.dateTime).isBefore(dateFilter.from)) return false;
    if (dateFilter.to && dayjs(task.dateTime).isAfter(dateFilter.to)) return false;
    return true;
  });

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="md" className="py-6">
        <Typography variant="h4" mb={4} align="center">
          Todo 
        </Typography>

        {/* Add Task Form */}
        <Box component="form" onSubmit={addTask} mb={4} display="flex" gap={2} flexWrap="wrap">
          <TextField
            label="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            error={!!errors.title}
            helperText={errors.title}
          />
          <DateTimePicker
            label="Select Date & Time"
            value={dateTime}
            onChange={(newValue) => setDateTime(newValue)}
            slotProps={{
              textField: {
                fullWidth: true,
                error: !!errors.dateTime,
                helperText: errors.dateTime,
              },
            }}
            minDateTime={dayjs()}
          />
          <Button type="submit" variant="contained" startIcon={<AddCircleIcon />}>
            Add Task
          </Button>
        </Box>

        {/* Filters */}
        <Box display="flex" gap={2} mb={3} flexWrap="wrap">
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
            </Select>
          </FormControl>
          <DateTimePicker
            label="From"
            value={dateFilter.from}
            onChange={(val) => setDateFilter({ ...dateFilter, from: val })}
          />
          <DateTimePicker
            label="To"
            value={dateFilter.to}
            onChange={(val) => setDateFilter({ ...dateFilter, to: val })}
          />
          <Button
            variant="outlined"
            onClick={() => {
              setDateFilter({ from: null, to: null });
              setStatusFilter("all");
            }}
          >
            Reset Filters
          </Button>
        </Box>

        {/* Task Table */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No tasks found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTasks.map((task) => (
                  <TableRow key={task.id} sx={{ bgcolor: task.completed ? "#e0f7fa" : "inherit" }}>
                    <TableCell>{task.title}</TableCell>
                    <TableCell>{dayjs(task.dateTime).format("MMM D, YYYY h:mm A")}</TableCell>
                    <TableCell>{task.completed ? "Completed" : "Pending"}</TableCell>
                    <TableCell align="center">
                      <IconButton color="success" onClick={() => toggleComplete(task.id)}>
                        <CheckCircleIcon />
                      </IconButton>
                      <IconButton color="info" onClick={() => { setEditTask(task); setOpenEdit(true); }}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" onClick={() => deleteTask(task.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Edit Modal */}
        <Dialog open={openEdit} onClose={() => setOpenEdit(false)}>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Task Title"
              value={editTask?.title || ""}
              onChange={(e) => setEditTask({ ...editTask!, title: e.target.value })}
              margin="normal"
            />
            <DateTimePicker
              label="Date & Time"
              value={dayjs(editTask?.dateTime)}
              onChange={(val) => setEditTask({ ...editTask!, dateTime: val!.toISOString() })}
              slotProps={{ textField: { fullWidth: true, margin: "normal" } }}
              minDateTime={dayjs()}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleEditSave}>
              Save
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <Dialog open={deleteTaskId !== null} onClose={cancelDelete}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>Are you sure you want to delete this task?</DialogContent>
          <DialogActions>
            <Button onClick={cancelDelete}>Cancel</Button>
            <Button variant="contained" color="error" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar Alarm Notification */}
        <Snackbar
          open={snackbar}
          autoHideDuration={4000}
          onClose={() => setSnackbar(false)}
        >
          <Alert severity="warning" onClose={() => setSnackbar(false)}>
            ⏰ Task Time Reached!
          </Alert>
        </Snackbar>
      </Container>
    </LocalizationProvider>
  );
}
