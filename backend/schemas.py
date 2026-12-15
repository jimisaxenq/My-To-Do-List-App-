from pydantic import BaseModel, EmailStr, Field


class TaskCreate(BaseModel):

    title: str


class TaskUpdate(BaseModel):

    title: str
    completed: bool


class Task(BaseModel):

    id: int
    title: str
    completed: bool
    user_id: int
    class Config:
        from_attributes = True
        

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class UserOut(BaseModel):
    id: int
    email: EmailStr

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    
class TaskReorder(BaseModel):
    task_ids: list[int]