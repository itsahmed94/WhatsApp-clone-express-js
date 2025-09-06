const io = require('socket.io')


 exports.socketMiddleware = AsyncHandler(async (socket, next) => {
    const { token:authorization } = socket.handshake.query;
    let token = null
    if (authorization && authorization.startsWith('Bearer')) {
        token = authorization.split(' ')[1]
    }
    //make sure token exist
    if (!token) {
        return next(new ErrorResponse(`Not authorized to access this route1`, 401))
    }
        next()
})
// verify token


