import mysql.connector

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="root",
    database="ai_support"
)

cursor = db.cursor()

print("Database Connected Successfully")