from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from models import User
from schemas import UserCreate, UserOut, Token
from auth import (
    get_password_hash,
    authenticate_user,
    create_access_token,
    get_current_user
)

from database import get_db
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


@app.post("/register", response_model=UserOut)
def register(user: UserCreate, db: Session = Depends(get_db)):
    email = user.email.lower()

    existing_user = db.query(User).filter(User.email == email).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        email=email,
        hashed_password=get_password_hash(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

@app.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": str(user.id)})

    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/")
def home():
    return {"message": "Welcome to the To-Do List API"}



@app.get("/tasks", response_model=list[schemas.Task])
def get_tasks(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.get_tasks(db, current_user.id)

@app.put("/tasks/reorder")
def reorder_tasks(
    data: schemas.TaskReorder,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    task_ids = data.task_ids

    if len(task_ids) != len(set(task_ids)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate task IDs are not allowed"
        )

    tasks = db.query(models.Task).filter(
        models.Task.user_id == current_user.id
    ).all()

    existing_ids = {task.id for task in tasks}

    if set(task_ids) != existing_ids:
        raise HTTPException(
            status_code=400,
            detail="Invalid task IDs"
        )

    task_lookup = {task.id: task for task in tasks}

    for position, task_id in enumerate(task_ids):
        task_lookup[task_id].position = position

    db.commit()

    return {"message": "Task order saved successfully"}

@app.post("/tasks", response_model=schemas.Task)
def create_task(
    task: schemas.TaskCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.create_task(db, task.title, current_user.id)


@app.put("/tasks/{task_id}", response_model=schemas.Task)
def update_task(
    task_id: int,
    task: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    updated = crud.update_task(
        db,
        task_id,
        task.title,
        task.completed,
        current_user.id
    )

    if updated is None:
        raise HTTPException(status_code=404, detail="Task not found")

    return updated


@app.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    deleted = crud.delete_task(db, task_id, current_user.id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"message": "Task deleted successfully"}
