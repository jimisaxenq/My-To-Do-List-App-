import models
from sqlalchemy.orm import Session


def get_tasks(db: Session, user_id: int):
    return db.query(models.Task).filter(
        models.Task.user_id == user_id
    ).order_by(models.Task.position.asc()).all()


def create_task(db: Session, title: str, user_id: int):
    last_task = db.query(models.Task).filter(
        models.Task.user_id == user_id
    ).order_by(models.Task.position.desc()).first()

    next_position = last_task.position + 1 if last_task else 0

    task = models.Task(
        title=title,
        user_id=user_id,
        position=next_position
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


def delete_task(db: Session, task_id: int, user_id: int):
    task = db.query(models.Task).filter(
        models.Task.id == task_id,
        models.Task.user_id == user_id
    ).first()

    if task:
        db.delete(task)
        db.commit()
        return True

    return False


def update_task(
    db: Session,
    task_id: int,
    title: str,
    completed: bool,
    user_id: int
):
    task = db.query(models.Task).filter(
        models.Task.id == task_id,
        models.Task.user_id == user_id
    ).first()

    if task:
        task.title = title
        task.completed = completed

        db.commit()
        db.refresh(task)

        return task

    return None
