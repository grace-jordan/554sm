////////////////////////////////
// Upload files to Cloudinary //
////////////////////////////////
const multer = require('multer')
const stream = require('stream')
const cloudinary = require('cloudinary').v2;
// debug
//console.log(cloudinary.config());

if (!process.env.CLOUDINARY_URL) {
    console.error('*******************************************************************************')
    console.error('*******************************************************************************\n')
    console.error('You must set the CLOUDINARY_URL environment variable for Cloudinary to function\n')
    console.error('\texport CLOUDINARY_URL="cloudinary:// get value from heroku"\n')
    console.error('*******************************************************************************')
    console.error('*******************************************************************************')
    process.exit(1)
}

const doUpload = (publicId, req, res, next) => {
	if (!req.file) {
        // No image uploaded, skip image logic
        req.imageUrl = null;
        return next();
    }
	const uploadStream = cloudinary.uploader.upload_stream(
        { public_id: req.body[publicId] },
        (error, result) => {    	
         // capture the url and public_id and add to the request
        if (error) {
            console.error("Cloudinary Upload Error:", error);
            return next(error);
        }
        req.fileurl = result.url
        req.fileid = result.public_id
        next()
	})

	// multer can save the file locally if we want
	// instead of saving locally, we keep the file in memory
	// multer provides req.file and within that is the byte buffer

	// we create a passthrough stream to pipe the buffer
	// to the uploadStream function for cloudinary.
	const s = new stream.PassThrough()
	s.end(req.file.buffer)
	s.pipe(uploadStream)
	s.on('end', uploadStream.end)
	// and the end of the buffer we tell cloudinary to end the upload.
}

// multer parses multipart form data.  Here we tell
// it to expect a single file upload named 'image'
// Read this function carefully so you understand
// what it is doing!
const uploadImage = (name) => (req, res, next) =>
     multer().single(name)(req, res, () => 
               doUpload(name, req, res, next))


module.exports = uploadImage

