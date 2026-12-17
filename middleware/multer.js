const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed"));
    }
};

const limits = {
    fileSize: 1024 * 1024 * 5
};

const upload = multer({
    storage,
    fileFilter,
    limits
});

module.exports = upload;