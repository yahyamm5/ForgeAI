import os
import sqlite3
from flask import Flask, request, jsonify

app = Flask(__name__)
DB_FILE = "tasks.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "HealthCheckerApp"}), 200

@app.route('/tasks', methods=['GET', 'POST'])
def handle_tasks():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    if request.method == 'POST':
        data = request.json or {}
        title = data.get('title', 'Untitled')
        desc = data.get('description', '')
        cursor.execute('INSERT INTO tasks (title, description) VALUES (?, ?)', (title, desc))
        conn.commit()
        task_id = cursor.lastrowid
        conn.close()
        return jsonify({"id": task_id, "title": title, "description": desc}), 201
    else:
        cursor.execute('SELECT * FROM tasks')
        tasks = cursor.fetchall()
        conn.close()
        return jsonify([{"id": r[0], "title": r[1], "description": r[2]} for r in tasks]), 200

@app.route('/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute('DELETE FROM tasks WHERE id = ?', (task_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Task deleted"}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
