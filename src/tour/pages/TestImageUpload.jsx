import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { CustomInput } from '../../shared/hook-form-components';
import CustomFileUploader from '../../shared/components/custom-file-uploader/CustomFileUploader';
import { validateImage } from '../../shared/utils/validation';

// TODO: Must need remove before merge
export default function TestImageUpload() {
  return (
    <div>
      <ImageUploader />
    </div>
  );
}

// Convert MB to bytes
const MBToBytes = (mb) => {
  if (typeof mb !== 'number' || mb < 0) {
    return 0;
  }
  // 1 MB = 1024 * 1024 bytes
  return mb * 1024 * 1024;
};

const MAX_FILE_SIZE_IN_MB = 2;
const MAX_FILE_SIZE_IN_BYTE = MBToBytes(MAX_FILE_SIZE_IN_MB);

const testImageUploadFormSchema = yup.object({
  name: yup.string().required('Name is required'),
  profileImage: validateImage({
    required: true,
    maxSizeInByte: MAX_FILE_SIZE_IN_BYTE
  }),
  galleryImages: yup
    .array()
    .of(validateImage({ required: true, maxSizeInByte: MAX_FILE_SIZE_IN_BYTE }))
    .required('At least one image is required.')
    .min(1, 'At least one image is required.')
    .max(5, 'You can upload a maximum of 5 images.'),
  coverImage: validateImage({
    required: false,
    maxSizeInByte: MAX_FILE_SIZE_IN_BYTE
  }),
  otherImages: yup
    .array()
    .of(
      validateImage({ required: false, maxSizeInByte: MAX_FILE_SIZE_IN_BYTE })
    )
});

async function handleFileField(fieldData) {
  if (fieldData instanceof File) {
    // If the field is already a File object, return it directly
    return fieldData;
  } else if (typeof fieldData === 'string') {
    // If the field is a string (URL), fetch and convert it to a File object
    try {
      const response = await fetch(fieldData);
      const blob = await response.blob();
      const urlObj = new URL(fieldData);
      const fileName = urlObj.pathname.split('/').pop();
      return new File([blob], fileName);
    } catch (error) {
      console.error(`Failed to load file from URL: ${fieldData}`, error);
      return null; // Return null if the conversion fails
    }
  }
  return null; // Return null if neither File nor string
}

const imageUrl1 =
  'https://otatestbucket1.s3.ap-south-1.amazonaws.com/tourUpload/tourImage/202411/1730972491325_1_aws_360_F_619000872_AxiwLsfQqRHMkNxAbN4l5wg1MsPgBsmo.jpg';
const imageUrl2 =
  'https://otatestbucket1.s3.ap-south-1.amazonaws.com/tourUpload/tourImage/202408/1715854292957_1_aws_8c4b87fe-c260-495a-8065-d52c66b0eb21.jpg';

function ImageUploader() {
  // const { data } = useGetQuery(['file_list'], `/files/list`);

  // const { mutate } = usePostMutation('/files');

  const { control, handleSubmit } = useForm({
    resolver: yupResolver(testImageUploadFormSchema),
    defaultValues: {
      galleryImages: [imageUrl1, imageUrl2]
    }
  });

  //   TODO: For testing purpose
  // Update form values when the API call completes
  // useEffect(() => {
  //   if (data) {
  //     reset(data); // Populate the form with data from the API
  //   }
  // }, [data, reset]);

  const onSubmitHandler = async (data) => {
    console.log(data, 'data from onSubmitHandler');

    const formData = new FormData();

    // Helper function to process individual fields
    async function processField(key, value, isArray = false) {
      if (isArray && Array.isArray(value)) {
        for (const item of value) {
          const processedFile = await handleFileField(item);
          if (processedFile) {
            formData.append(key, processedFile);
          }
        }
      } else {
        const processedFile = await handleFileField(value);
        if (processedFile) {
          formData.append(key, processedFile);
        }
      }
    }

    formData.append('name', data.name);
    await processField('profileImage', data.profileImage);
    await processField('galleryImages', data.galleryImages, true);
    await processField('coverImage', data.coverImage);
    await processField('otherImages', data.otherImages, true);

    // mutate(formData);
    alert(formData);
  };

  return (
    <div className="py-5">
      <div className="container">
        <div>
          <form
            className="card d-grid gap-4 p-5"
            onSubmit={handleSubmit(onSubmitHandler)}>
            <div className="form-group mb-3  border py-2">
              <CustomInput
                isRequired
                name="name"
                control={control}
                label="Name"
                placeholder="Enter name"
              />
            </div>

            <div className="border py-2">
              <CustomFileUploader
                control={control}
                name={`profileImage`}
                isMultiple={false}
                btnText="Browse Image"
                maxSizeInByteInMb={MAX_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                // TODO: Doesn't work properly
                maxFiles={1}
                label={'Profile Image'}
                isRequired
              />
            </div>

            <div className="border py-2">
              <CustomFileUploader
                control={control}
                name={`galleryImages`}
                isMultiple={true}
                btnText="Browse Images"
                maxSizeInByteInMb={MAX_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                // TODO: Doesn't work properly
                maxFiles={4}
                label={'Gallery Images'}
                isRequired
              />
            </div>

            <div className="border py-2">
              <CustomFileUploader
                control={control}
                name={`coverImage`}
                isMultiple={false}
                btnText="Browse Image"
                maxSizeInByteInMb={MAX_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                // TODO: Doesn't work properly
                maxFiles={1}
                label={'Cover Image'}
              />
            </div>

            <div className="border py-2">
              <CustomFileUploader
                control={control}
                name={`otherImages`}
                isMultiple={true}
                btnText="Browse Images"
                maxSizeInByteInMb={MAX_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                // TODO: Doesn't work properly
                maxFiles={4}
                label={'Other Images'}
              />
            </div>

            <button type="submit" className={`btn btn-primary `}>
              Submit
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

