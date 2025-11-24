const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader")

const packageDef = protoLoader.loadSync("todo.proto", {})
const grpcObject = grpc.loadPackageDefinition(packageDef);

const todoPackage = grpcObject.todoPackage;

const server = new grpc.Server();

//server.bind("0.0.0.0:40000", grpc.ServerCredentials.createInsecure()); // http needs credentials by default but grpc allows to bypass it
server.addService(todoPackage.Todo.service, {
    "createTodo": createTodo,
    "readTodos": readTodos,
    "readTodosStream": readTodosStream
});
//server.start()

server.bindAsync(
    "0.0.0.0:40000",
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
        if (err) {
            console.error("Failed to bind:", err);
            return;
        }
        console.log("Server running on port", port);
        // server.start();
    }
);

const todos = []
function createTodo(call, callback) {
    const todoItem = {
        "id": todos.length + 1,
        "text": call.request.text
    }
    todos.push(todoItem)
    callback(null, todoItem);
}

function readTodos(call, callback) {
    callback(null, {
        "items": todos
    });
}

function readTodosStream(call, callback) {
    todos.forEach(t => call.write(t));
    call.end();
}