# run.py
# ======
# This is the entry point of our Flask backend.
# When you type "python run.py" in the terminal,
# Python starts here and launches the web server.

from app import create_app

# create_app() builds and configures our Flask application
# We pass "uploads" as the folder where resumes will be saved
app = create_app(upload_folder="uploads")

# This block only runs when you directly execute this file
# It does NOT run if another file imports from this file
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",   # Accept connections from any IP address
                           # "0.0.0.0" means "listen on all network interfaces"
                           # If we used "127.0.0.1" it would only work on THIS computer
                           # "0.0.0.0" makes it work inside Docker too

        port=5000,         # The port number our server listens on
                           # Like a door number — frontend knocks on door 5000

        debug=True         # Debug mode: auto-restarts server when you save code
                           # Also shows detailed error messages
                           # NEVER use debug=True in production (security risk)
    )


