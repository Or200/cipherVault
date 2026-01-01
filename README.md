install dependencies from package.json

route get "/" = check if server is work.


route post "/api/auth/register" = Create a new user in MongoDB.
you need pass username and password in "body"


route post "/api/messages/encrypt" = ncrypt a message, save it in MySQL, and increase the user counter
you need pass username and password in "body"


route post "/api/messages/decrypt" = Load message using id. Decrypt a message if possible.
you need pass username and password in "body"


route get "/api/users/me" = Return user data from MongoDB.
you need pass username and password in "headers" (["x-username"] & ["x-password"])


route get "/api/messages" = Return all messages of the given username
you need pass username and password in "headers" (["x-username"] & ["x-password"])

renser website
https://ciphervault-jzat.onrender.com/




