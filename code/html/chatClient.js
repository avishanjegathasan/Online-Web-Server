//Avishan Jegathasan
//101332838

//connect to server and retain the socket
//connect to same host that served the document

//const socket = io('http://' + window.document.location.host)
const socket = io() //by default connects to same server that served the page
let username  = ''

const sendButton = document.getElementById('send_button') //send button as a variable so it can be called
sendButton.disabled = true // referenced from: https://www.w3schools.com/jsref/prop_pushbutton_disabled.asp, disable it until a valid username has been entered

socket.on('serverSays', function(data) {//event to listen to server's messages
  let msgDiv = document.createElement('div'); 
  msgDiv.textContent = data.message; //save the message property as the content

  if(data.hasOwnProperty("valid")){ //if it has a valid property, the message is about username
    sendButton.disabled = !(data.valid)
    document.getElementById('connect_button').disabled = data.valid  // referenced from: https://www.w3schools.com/jsref/prop_pushbutton_disabled.asp, the button being disabled or not is dependent on if the username was valid or not
    //not valid?
    if(data.valid === false){
      document.getElementById('userBox').value = "" //clear the box
      document.getElementById('messages').innerHTML = ""//clear the messages
    }
    else{
      document.getElementById('userBox').disabled = true //valid? disable the textbox so the user can't change their name
      document.getElementById('messages').innerHTML = ""
    }
  }

  if(data.hasOwnProperty("private") && data.private === true){ //private message, add the message to private css styling (green font and text bubble)
    msgDiv.classList.add("privateMessage")
  }
  
  if(data.hasOwnProperty('senderID')){
    if(data.senderID === socket.id){//if the message's senderID matches the socketID of the client, that means they are the sender. So for them the message has sender CSS styling (blue font and text bubble)
      msgDiv.classList.add("senderMessage")
    }
}

  if(data.hasOwnProperty('falsePrivate')){ //failed private message
    msgDiv.classList.add("errorMessage") //unique CSS so it looks different from other messages, no bubble
}
  document.getElementById('messages').appendChild(msgDiv); 
})

function sendMessage() {
  let message = document.getElementById('msgBox').value.trim() //get the input from the textbox
  if(message === '' || username === "") return //do nothing
  socket.emit('clientSays', message) //send to the server
  document.getElementById('msgBox').value = '' //clear textfield
}

function connectUser() {
  username = document.getElementById('userBox').value //get input from username box
  if(username === '') {
    return} //do nothing
  document.getElementById('userBox').value = username //keep the userbox value as the user name
  socket.emit('register', username) //send register event to the user to inform about user name
}

function clearMessage(){
  document.getElementById('messages').innerHTML = "" //clear the entire html
}

function handleKeyDown(event) {
  const ENTER_KEY = 13 //keycode for enter key
  if (event.keyCode === ENTER_KEY) {
    sendMessage()
    return false //don't propogate event
  }
}

//Add event listeners
document.addEventListener('DOMContentLoaded', function() {
  //This function is called after the browser has loaded the web page

  //add listener to buttons
  document.getElementById('send_button').addEventListener('click', sendMessage)
  document.getElementById('connect_button').addEventListener('click', connectUser)
  document.getElementById('clear_button').addEventListener('click', clearMessage)

  //add keyboard handler for the document as a whole, not separate elements.
  document.addEventListener('keydown', handleKeyDown)
  //document.addEventListener('keyup', handleKeyUp)
})
