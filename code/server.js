/*
Avishan Jegathasan
101332838


(c) 2025 Louis D. Nel
Based on:
https://socket.io
see in particular:
https://socket.io/docs/
https://socket.io/get-started/chat/


To test open several browsers to: http://localhost:3000/chatClient.html

*/
const server = require('http').createServer(handler)
const io = require('socket.io')(server) //wrap server app in socket io capability
const fs = require('fs') //file system to server static files
const url = require('url'); //to parse url strings
const PORT = process.argv[2] || process.env.PORT || 3000 //useful if you want to specify port through environment variable
                                                         //or command-line arguments

const ROOT_DIR = 'html' //dir to serve static files from

const MIME_TYPES = {
  'css': 'text/css',
  'gif': 'image/gif',
  'htm': 'text/html',
  'html': 'text/html',
  'ico': 'image/x-icon',
  'jpeg': 'image/jpeg',
  'jpg': 'image/jpeg',
  'js': 'application/javascript',
  'json': 'application/json',
  'png': 'image/png',
  'svg': 'image/svg+xml',
  'txt': 'text/plain'
}

function get_mime(filename) {
  for (let ext in MIME_TYPES) {
    if (filename.indexOf(ext, filename.length - ext.length) !== -1) {
      return MIME_TYPES[ext]
    }
  }
  return MIME_TYPES['txt']
}

server.listen(PORT) //start http server listening on PORT

function handler(request, response) {
  //handler for http server requests including static files
  let urlObj = url.parse(request.url, true, false)
  console.log('\n============================')
  console.log("PATHNAME: " + urlObj.pathname)
  console.log("REQUEST: " + ROOT_DIR + urlObj.pathname)
  console.log("METHOD: " + request.method)

  let filePath = ROOT_DIR + urlObj.pathname
  if (urlObj.pathname === '/') filePath = ROOT_DIR + '/index.html'

  fs.readFile(filePath, function(err, data) {
    if (err) {
      //report error to console
      console.log('ERROR: ' + JSON.stringify(err))
      //respond with not found 404 to client
      response.writeHead(404);
      response.end(JSON.stringify(err))
      return
    }
    response.writeHead(200, {
      'Content-Type': get_mime(filePath)
    })
    response.end(data)
  })

}

//Socket Server
let registeredUser = [] //hold all the usernames of the clients
let registeredID = [] //hold all the socket.id of the user so we can send specific messages to different clients, referenced from: https://socket.io/docs/v3/server-socket-instance/

io.on('connection', function(socket) {
  console.log('client connected') //inform that client has connected, now we have has access to various properties
  //console.dir(socket)

  socket.on("register", function(data){ //listening for the "register" event when the client enters a username
    username = data //save their choice as the username
    validCharacters = validChar(username) //check if the username is only letters and numbers
    //checking if first char is a letter referenced from: https://bobbyhadz.com/blog/javascript-check-if-character-is-letter
    if(!registeredUser.includes(username) && username.toUpperCase() !== "ME" && username.charAt(0).toUpperCase() !== username.charAt(0).toLowerCase() && validCharacters){ //checking if username is already selected, not "Me", first char is a letter, and no unique symbols
      //add the corresponding ID and Usernames at the same time so they have the same index, so if we call by username, we can use the same index to reference their socket.id
      registeredID.push(socket.id)
      registeredUser.push(username) 
      socket.username = username
      socket.emit("serverSays", {message: `${username} has connected to the CHAT SERVER`, valid: true}) //connected acknowledgement
    }else{
      socket.emit("serverSays", {message:`ERROR: ${username} is not valid or taken. NO unique symbols, BEGIN with letters, NO "Me", NO ending with space`, valid: false}) //inform invalid username
    }
  })
  socket.on('clientSays', function(data) { //listening for client messages
    console.log('RECEIVED: ' + data)
    //to broadcast message to everyone including sender:

    if(data.includes(":")){ //if it has ':' it's a private message
      let counter= 0;
      //split the message into the message and recipients
      let privateMessage = data.split(":") 
      let recipients = privateMessage[0].split(",")
      let message = privateMessage[1]

      for(let recipient of recipients){ //for every recipient
        recipient =recipient.trim()
        if(registeredUser.includes(recipient)){ //see if they are a registered user using their username
          //only the sender sees the message one time for the overall group message
          while(counter === 0) {
            socket.emit("serverSays", {message :`Me {to: ${recipients}}: ${message}`, private:true})
            counter++
          }
          let index = registeredUser.indexOf(recipient) //get the index of where the username is in the registeredUser array, it matches the same index of the socket.id of that client in the registeredID array
          io.to(registeredID[index]).emit('serverSays', { message: socket.username +": " + privateMessage[1], private: true}) //send a messages only to specific clients not broadcast to every client
        }
        else{
          socket.emit("serverSays", {message:`ERROR: private message was not sent to "${recipient}", user not found`, falsePrivate :true}) //if the recipient was not found tell the sender, their message was not sent
        }
    }
  }
    else{
      if(socket.username && registeredUser.includes(socket.username)){ //makes sure only registered users are sending messages.
        socket.emit("serverSays", {message :`Me: ${data}`, senderID: socket.id}) //sender receives the message with {Me}
        for(let user in registeredID){
          if(registeredID[user] !== socket.id){
            io.to(registeredID[user]).emit('serverSays', { message: socket.username +": " + data, senderID: socket.id, private: false}) //broadcast to everyone registered excluding sender
        }
    }
  }
    }
  })

  //check if all the char are letters or numbers
  function validChar(username) {//reference and unicode reference from: https://www.w3schools.com/charsets/ref_utf_basic_latin.asp
    for (let index = 0; index < username.length; index++) {
      if (!((username.charCodeAt(index) >= 48 && username.charCodeAt(index) <= 57) || 
            (username.charCodeAt(index) >= 65 && username.charCodeAt(index) <= 90) || 
            (username.charCodeAt(index) >= 97 && username.charCodeAt(index) <= 122) || username[index] === " ")) {
        return false;
      }
    }
    //last char can't be a space
    if (username[username.length - 1] === " ") {
      return false;
    }

    return true;
  }
  

  socket.on('disconnect', function(data) {
    //event emitted when a client disconnects
    console.log('client disconnected')
    //when client leaves, remove them from the registeredUser and registeredID array so that others can use the same username
    let index = registeredID.indexOf(socket.id);
    if(index !== -1){
      registeredID.splice(index, 1);
      registeredUser.splice(index, 1);
    }
  })
})

console.log(`Server Running at port ${PORT}  CNTL-C to quit`)
console.log(`To Test:`)
console.log(`Open several browsers to: http://localhost:${PORT}/chatClient.html`)