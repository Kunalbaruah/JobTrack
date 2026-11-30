from flask import Flask, render_template, request, jsonify, session
import mysql.connector
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)

# Secret key for sessions
app.secret_key = "jobtrack-secret-key"


# ==========================================
# MYSQL CONNECTION
# ==========================================

def get_db():

    connection = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Root@123",
        database="jobtrack"
    )

    return connection


# ==========================================
# HOME
# ==========================================

@app.route("/")
def home():

    if "user_id" in session:
        # templates contain index.html (dashboard view) — render that
        return render_template("index.html")

    return render_template("login.html")


# ==========================================
# REGISTER PAGE
# ==========================================

@app.route("/register")
def register_page():

    return render_template("register.html")


# ==========================================
# LOGIN PAGE
# ==========================================

@app.route("/login")
def login_page():

    return render_template("login.html")


# ==========================================
# REGISTER API
# ==========================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json() or {}

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")


    # Check fields

    if not name or not email or not password:

        return jsonify({
            "error": "All fields are required"
        }), 400


    # Hash password

    hashed_password = generate_password_hash(password)


    connection = get_db()

    cursor = connection.cursor()

    try:

        cursor.execute(
            """
            INSERT INTO users
            (name, email, password)

            VALUES (%s, %s, %s)
            """,

            (
                name,
                email,
                hashed_password
            )
        )

        connection.commit()

    except mysql.connector.IntegrityError:
        # likely duplicate email
        return jsonify({
            "error": "Email already registered"
        }), 409

    finally:
        # ensure resources are closed in all cases
        try:
            cursor.close()
        except Exception:
            pass
        try:
            connection.close()
        except Exception:
            pass


    return jsonify({
        "message": "Registration successful"
    }), 201


# ==========================================
# LOGIN API
# ==========================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json() or {}

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400


    connection = get_db()

    cursor = connection.cursor(dictionary=True)


    cursor.execute(
        """
        SELECT *
        FROM users
        WHERE email = %s
        """,

        (email,)
    )


    user = cursor.fetchone()


    cursor.close()
    connection.close()


    # User not found

    if user is None:

        return jsonify({
            "error": "Invalid email or password"
        }), 401


    # Check password

    if not check_password_hash(
        user["password"],
        password
    ):

        return jsonify({
            "error": "Invalid email or password"
        }), 401


    # Create session

    session["user_id"] = user["id"]

    session["user_name"] = user["name"]


    return jsonify({
        "message": "Login successful"
    })


# ==========================================
# LOGOUT
# ==========================================

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "message": "Logged out successfully"
    })


# ==========================================
# RUN APP
# ==========================================

if __name__ == "__main__":

    app.run(debug=True)