from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import crud
import models
import schemas

from database import engine, get_db

models.Base.metadata.create_all(bind=engine)
app = FastAPI(title="To-Do List API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://my-to-do-list-app-cyan-iota.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to the To-Do List API"}


@app.get("/tasks", response_model=list[schemas.Task])
def get_tasks(db: Session = Depends(get_db)):
    return crud.get_tasks(db)


@app.post("/tasks", response_model=schemas.Task)
def create_task(task: schemas.TaskCreate,
                db: Session = Depends(get_db)):
    return crud.create_task(db, task.title)


@app.put("/tasks/{task_id}", response_model=schemas.Task)
def update_task(task_id: int,
                task: schemas.TaskUpdate,
                db: Session = Depends(get_db)):

    updated = crud.update_task(
        db,
        task_id,
        task.title,
        task.completed
    )

    if updated is None:
        raise HTTPException(status_code=404, detail="Task not found")

    return updated


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int,
                db: Session = Depends(get_db)):

    deleted = crud.delete_task(db, task_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"message": "Task deleted successfully"}