
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '/var/www/Website/api/.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createBucket() {
    const bucketName = 'properties';

    console.log(`Checking bucket: ${bucketName}`);

    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
        console.error('List Error:', listError);
        return;
    }

    const exists = buckets.find(b => b.name === bucketName);

    if (exists) {
        console.log('Bucket already exists');
        // Update to public if needed
        const { error: updateError } = await supabase.storage.updateBucket(bucketName, {
            public: true,
            fileSizeLimit: 5242880, // 5MB
            allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
        });
        if (updateError) console.error('Update Error:', updateError);
        else console.log('Bucket updated to public');
    } else {
        console.log('Creating bucket...');
        const { data, error } = await supabase.storage.createBucket(bucketName, {
            public: true,
            fileSizeLimit: 5242880, // 5MB
            allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
        });

        if (error) {
            console.error('Create Error:', error);
        } else {
            console.log('Bucket created successfully:', data);
        }
    }
}

createBucket();
