const AWS = require('aws-sdk');

function createDisabledS3() {
  return {
    upload: () => ({ promise: async () => { throw new Error('S3 is not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, and AWS_S3_BUCKET.'); } }),
    getSignedUrlPromise: async () => { throw new Error('S3 is not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, and AWS_S3_BUCKET.'); }
  };
}

const hasValidConfig =
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_ACCESS_KEY_ID !== 'YOUR_KEY' &&
  process.env.AWS_SECRET_ACCESS_KEY &&
  process.env.AWS_SECRET_ACCESS_KEY !== 'YOUR_SECRET' &&
  process.env.AWS_REGION &&
  process.env.AWS_S3_BUCKET;

if (!hasValidConfig) {
  console.warn('S3 is not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, and AWS_S3_BUCKET before using upload routes.');
  module.exports = createDisabledS3();
} else {
  const s3 = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
  });

  module.exports = s3;
}