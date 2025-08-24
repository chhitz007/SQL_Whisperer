from flask import Flask, request, jsonify
import psycopg2
import os
from dotenv import load_dotenv
import google.generativeai as genai
from flask_cors import CORS

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Global DB connection
db_conn = None

# Configure Gemini AI
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-1.5-flash")


def get_db_schema():
    
    # Fetch current DB schema (tables + columns) for Gemini prompt
    global db_conn
    cursor = db_conn.cursor()
    cursor.execute("""
        SELECT table_name, column_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
        ORDER BY table_name, ordinal_position;
    """)
    rows = cursor.fetchall()
    cursor.close()

    schema = {}
    for table, column in rows:
        schema.setdefault(table, []).append(column)

    schema_text = "\n".join(
        [f"{table}({', '.join(columns)})" for table, columns in schema.items()]
    )
    return schema_text


def generate_sql(prompt):
    """
    Use Gemini to convert a natural language prompt into SQL.
    The prompt is smarter: it detects all types automatically and always outputs 'item' and 'type'.
    """
    schema_text = get_db_schema() if db_conn else "No schema available"

    sql_prompt = f"""
Database Schema:
{schema_text}

You are an expert SQL assistant.
Convert the following natural language request into a valid **PostgreSQL query only**.
- Do NOT include explanations.
- Use the exact table and column names as in the schema.
- Dynamically detect all types/categories mentioned in the request (e.g., Actor, Movie, Director, Genre, etc.).
- Include two columns in the output:
    1. 'item' → the main value (name, title, etc.)
    2. 'type' → the category (Actor, Movie, Director, Genre, etc.)
- Return only the SQL, nothing else.

Request: {prompt}
    """

    response = model.generate_content(sql_prompt)
    sql = response.text.strip()

    # Clean code block markers if present
    if sql.startswith("```"):
        sql = sql.split("```")[1]
    sql = sql.replace("sql", "").strip()

    return sql


@app.route("/connect", methods=["POST"])
def connect_db():
    global db_conn
    data = request.json
    host = data.get("host")
    port = data.get("port", 5432)
    dbname = data.get("dbname")
    user = data.get("user")
    password = data.get("password")

    try:
        db_conn = psycopg2.connect(
            host=host, port=port, dbname=dbname, user=user, password=password
        )
        return jsonify({"status": "success", "message": "Connected to DB!"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400


def execute_safe_query(query):

    # Execute SQL safely and return results
    global db_conn
    cursor = db_conn.cursor()

    dangerous_keywords = ["DROP", "DELETE", "TRUNCATE", "ALTER"]
    if any(query.strip().upper().startswith(word) for word in dangerous_keywords):
        return {"status": "warning", "message": "This query is dangerous!"}

    try:
        cursor.execute(query)

        if cursor.description:
            columns = [desc[0] for desc in cursor.description]
            rows = cursor.fetchall()
            result = [dict(zip(columns, row)) for row in rows]
        else:
            db_conn.commit()
            result = {"message": "Query executed successfully"}

        cursor.close()
        return {"status": "success", "result": result}

    except Exception as e:
        db_conn.rollback()
        cursor.close()
        return {"status": "error", "message": str(e)}


def restructure_results(flat_result):
    
    # Convert flat list of items with 'type' into column-wise table
    table = {}
    for row in flat_result:
        t = row.get("type", "Unknown")
        table.setdefault(t, []).append(row.get("item", ""))

    max_len = max(len(col) for col in table.values())
    for col in table:
        while len(table[col]) < max_len:
            table[col].append("")

    return table


@app.route("/query", methods=["POST"])
def run_query():
    global db_conn
    if db_conn is None:
        return jsonify({"status": "error", "message": "DB not connected"}), 400

    data = request.json
    query = data.get("query")

    result = execute_safe_query(query)
    status_code = 200 if result["status"] != "error" else 400
    return jsonify(result), status_code


@app.route("/ask", methods=["POST"])
def ask_gemini():
    global db_conn
    if db_conn is None:
        return jsonify({"status": "error", "message": "DB not connected"}), 400

    data = request.json
    question = data.get("question")

    try:
        # Step 1: NL → SQL
        sql_query = generate_sql(question)

        # Step 2: Execute SQL
        result = execute_safe_query(sql_query)
        if result["status"] == "error":
            return jsonify(result), 400

        # Step 3: Restructure into column-wise table
        flat_result = result["result"]
        table_result = restructure_results(flat_result)

        return jsonify({"status": "success", "table": table_result})

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400


if __name__ == "__main__":
    app.run(debug=True)




