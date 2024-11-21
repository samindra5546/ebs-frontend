import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { CustomInput } from '../../shared/hook-form-components';
import {
  MBToBytes,
  validateFile,
  validateImage
} from '../../shared/utils/validation';
import CustomImageUploader from '../../shared/components/custom-image-uploader/CustomImageUploader';
import { useGetQuery, usePostMutation } from '../../shared/api/Mutations';
import CustomFileUploader from '../../shared/components/custom-file-uploader/CustomFileUploader';

// TODO: Must need remove before merge
export default function TestImageUpload() {
  return (
    <div>
      <ImageUploader />
    </div>
  );
}

const MAX_IMAGE_FILE_SIZE_IN_MB = 2;
const MAX_IMAGE_FILE_SIZE_IN_BYTE = MBToBytes(MAX_IMAGE_FILE_SIZE_IN_MB);

const MAX_FILE_SIZE_IN_MB = 1;
const MAX_FILE_SIZE_IN_BYTE = MBToBytes(MAX_FILE_SIZE_IN_MB);

const testImageUploadFormSchema = yup.object({
  name: yup.string().required('Name is required'),
  singleFile1: validateFile({
    required: true,
    maxSizeInByte: MAX_FILE_SIZE_IN_BYTE
  }),
  multipleFile1: yup
    .array()
    .of(
      validateFile({
        required: true,
        maxSizeInByte: MAX_FILE_SIZE_IN_BYTE
      })
    )
    .required('At least one file is required.')
    .min(1, 'At least one file is required.')
    .max(4, 'You can upload a maximum of 4 files.'),
  profileImage: validateImage({
    required: true,
    maxSizeInByte: MAX_IMAGE_FILE_SIZE_IN_BYTE
  }),
  galleryImages: yup
    .array()
    .of(
      validateImage({
        required: true,
        maxSizeInByte: MAX_IMAGE_FILE_SIZE_IN_BYTE
      })
    )
    .required('At least one image is required.')
    .min(1, 'At least one image is required.')
    .max(4, 'You can upload a maximum of 4 images.'),
  coverImage: validateImage({
    required: false,
    maxSizeInByte: MAX_IMAGE_FILE_SIZE_IN_BYTE
  }),
  otherImages: yup.array().of(
    validateImage({
      required: false,
      maxSizeInByte: MAX_IMAGE_FILE_SIZE_IN_BYTE
    })
  )
});

// File input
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

// base64
async function handleFileFieldToBase64(fieldData) {
  if (fieldData instanceof File) {
    // Convert File object to Base64
    return await convertFileToBase64(fieldData);
  } else if (typeof fieldData === 'string') {
    // If the field is a string (URL), fetch, convert to File, and then Base64
    try {
      const response = await fetch(fieldData);
      const blob = await response.blob();
      const urlObj = new URL(fieldData);
      const fileName = urlObj.pathname.split('/').pop() || 'downloadedFile';
      const file = new File([blob], fileName);

      // Convert the fetched File object to Base64
      return await convertFileToBase64(file);
    } catch (error) {
      console.error(`Failed to load file from URL: ${fieldData}`, error);
      return null; // Return null if the conversion fails
    }
  }
  return null; // Return null if the input is neither a File nor a string
}

// Helper function to convert File object to Base64
function convertFileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) =>
      reject(`Failed to convert file to Base64: ${error}`);
    reader.readAsDataURL(file);
  });
}

const imageUrl1 =
  'https://otatestbucket1.s3.ap-south-1.amazonaws.com/tourUpload/tourImage/202411/1730972491325_1_aws_360_F_619000872_AxiwLsfQqRHMkNxAbN4l5wg1MsPgBsmo.jpg';
const imageUrl2 =
  'https://otatestbucket1.s3.ap-south-1.amazonaws.com/tourUpload/tourImage/202408/1715854292957_1_aws_8c4b87fe-c260-495a-8065-d52c66b0eb21.jpg';

const pdfUrl1 = `https://pdfobject.com/pdf/sample.pdf`;
const pdfUrl2 = `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf`;

function ImageUploader() {
  // const { data } = useGetQuery(['file_list'], `/files/list`);

  const { mutate } = usePostMutation('/files');

  const { control, handleSubmit, getValues } = useForm({
    resolver: yupResolver(testImageUploadFormSchema),
    defaultValues: {
      singleFile1: pdfUrl1,
      multipleFile1: [pdfUrl2, pdfUrl1],
      profileImage: imageUrl1,
      galleryImages: [imageUrl1, imageUrl2]
    }
  });

  console.log(getValues(), `getValues()`);

  //   TODO: For testing purpose
  // Update form values when the API call completes
  // useEffect(() => {
  //   if (data) {
  //     reset(data); // Populate the form with data from the API
  //   }
  // }, [data, reset]);

  // TODO: Need to align submission process
  const onSubmitHandler = async (data) => {
    console.log(data, 'data from onSubmitHandler');

    const formData = new FormData();

    // Helper function to process individual fields
    async function processField(key, value, isArray = false) {
      if (isArray && Array.isArray(value)) {
        for (const item of value) {
          // const processedFile = await handleFileFieldToBase64(item);
          const processedFile = await handleFileField(item);

          if (processedFile) {
            formData.append(key, processedFile);
          }
        }
      } else {
        // const processedFile = await handleFileFieldToBase64(value);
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

    mutate(formData);
    // alert(formData);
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
              <CustomFileUploader.Single
                control={control}
                name={`singleFile1`}
                btnText="Browse PDF file"
                maxSizeInMb={MAX_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'application/pdf': []
                }}
                maxFiles={1}
              />
            </div>

            <div className="border py-2">
              <CustomFileUploader.Multiple
                control={control}
                name={`multipleFile1`}
                btnText="Browse PDF files"
                maxSizeInMb={MAX_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'application/pdf': []
                }}
                maxFiles={4}
              />
            </div>

            <div className="border py-2">
              <CustomImageUploader.Single
                control={control}
                name={`profileImage`}
                btnText="Browse Image"
                maxSizeInMb={MAX_IMAGE_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                isReturnBase64
              />
            </div>

            <div className="border py-2">
              <CustomImageUploader.Multiple
                control={control}
                name={`galleryImages`}
                btnText="Browse Images"
                maxSizeInMb={MAX_IMAGE_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                maxFiles={3}
                label={'Gallery Images'}
                isRequired
              />
            </div>

            <div className="border py-2">
              <CustomImageUploader.Single
                control={control}
                name={`coverImage`}
                btnText="Browse Image"
                maxSizeInMb={MAX_IMAGE_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
              />
            </div>

            <div className="border py-2">
              <CustomImageUploader.Multiple
                control={control}
                name={`otherImages`}
                btnText="Browse Images"
                maxSizeInMb={MAX_IMAGE_FILE_SIZE_IN_MB}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                maxFiles={4}
                label={'Other Images'}
                isRequired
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

