import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useGetQuery, usePostMutation } from '../../shared/api/Mutations';
import { CustomInput } from '../../shared/hook-form-components';
import CustomFileUploader from '../../shared/components/custom-file-uploader/CustomFileUploader';
import { imageDimensionChecker } from '../../shared/utils/helperUtils';
import { isValidFileType } from '../tour-utils/validation';

export default function TestImageUpload() {
  return (
    <div>
      <ImageUploader />
    </div>
  );
}

// Convert bytes to MB
const bytesToMB = (bytes) => {
  if (typeof bytes !== 'number' || bytes < 0) {
    return 0;
  }
  return bytes / (1024 * 1024); // 1 MB = 1024 * 1024 bytes
};

// Convert MB to bytes
const MBToBytes = (mb) => {
  if (typeof mb !== 'number' || mb < 0) {
    return 0;
  }
  return mb * 1024 * 1024; // 1 MB = 1024 * 1024 bytes
};

const MAX_FILE_SIZE_IN_BYTE = MBToBytes(0.3); // 100KB

export const validateImage = ({ required, maxSizeInByte, dimension = {} }) => {
  const { maxWidth, maxHeight } = dimension;

  let schema = yup
    .mixed()
    .test(
      'is-valid-type-or-string',
      'Not a valid image type or existing image string',
      (value) => {
        if (!value) return true; // Skip validation for optional fields if value is null or undefined
        if (typeof value === 'string') return value.trim().length > 0; // Valid URL
        return value && isValidFileType(value.name, 'image'); // Validate image file type
      }
    )
    .test(
      'is-valid-size-if-file',
      `Max allowed size is ${bytesToMB(maxSizeInByte ?? 0)} MB`,
      (value) => {
        if (!value) return true; // Skip validation for optional fields
        if (typeof value === 'string') return true; // Skip size check for URLs
        if (maxSizeInByte) {
          return value && value.size <= maxSizeInByte; // Validate file size if maxSizeInByte is provided
        }
        return true;
      }
    )
    .test(
      'fileDimension',
      `Maximum size: Width: ${maxWidth}px and Height: ${maxHeight}px`,
      async (value) => {
        if (!value) return true; // Skip validation for optional fields
        if (typeof value !== 'string') {
          if (maxWidth && maxHeight) {
            return await imageDimensionChecker(value, maxWidth, maxHeight); // Validate dimensions if maxWidth and maxHeight are provided
          }
          return true;
        }
        return true;
      }
    );

  // Conditionally apply required or nullable based on the 'required' parameter
  if (required) {
    schema = schema.required('Image is required');
  } else {
    schema = schema.nullable(); // Optional fields
  }

  return schema;
};

const testImageUploadFormSchema = yup.object({
  name: yup.string().required('Name is required'),
  // profileImage: yup.mixed(),
  profileImage: validateImage({
    required: true,
    maxSizeInByte: MAX_FILE_SIZE_IN_BYTE
  }),
  // profileImage: yup
  //   .mixed()
  //   .required('Required')
  //   .test(
  //     'is-valid-type-or-string',
  //     'Not a valid image type or existing image string',
  //     (value) => {
  //       if (typeof value === 'string') {
  //         return value.trim().length > 0; // Valid existing image URL
  //       }
  //       return value && isValidFileType(value.name, 'image'); // New image file
  //     }
  //   )
  //   .test('is-valid-size-if-file', 'Max allowed size is 100KB', (value) => {
  //     if (typeof value === 'string') return true; // Skip size check for strings
  //     return value && value.size <= MAX_FILE_SIZE_IN_BYTE; // Check size for files
  //   })
  //   .test(
  //     'fileDimension',
  //     `Maximum size: Width: ${100}px and Height: ${100}px`,
  //     async (value) => {
  //       if (typeof value !== 'string') {
  //         return await imageDimensionChecker(value, 100, 200);
  //       }
  //       return true;
  //     }
  //   ),
  // galleryImages: yup.mixed(),
  galleryImages: yup.array().of(validateImage({ required: false })),
  // galleryImages: yup
  //   .array()
  //   .of(
  //     yup
  //       .mixed()
  //       .test(
  //         'is-valid-type-or-string',
  //         'Not a valid image type or existing image string',
  //         (value) => {
  //           if (typeof value === 'string') {
  //             return value.trim().length > 0; // Valid existing image URL
  //           }
  //           return value && isValidFileType(value.name, 'image'); // New image file
  //         }
  //       )
  //       .test('is-valid-size-if-file', 'Max allowed size is 100KB', (value) => {
  //         if (typeof value === 'string') return true; // Skip size check for strings
  //         return value && value.size <= MAX_FILE_SIZE_IN_BYTE; // Check size for files
  //       })
  //   )
  //   .required('At least one image is required.')
  //   .min(1, 'At least one image is required.')
  //   .max(5, 'You can upload a maximum of 5 images.'),
  // coverImage: yup.mixed(),
  // otherImages: yup.mixed(),
  coverImage: yup
    .mixed()
    .nullable()
    .test(
      'is-valid-type-or-string',
      'Not a valid image type or existing image string',
      (value) => {
        if (!value) return true;
        if (typeof value === 'string') {
          return value.trim().length > 0; // Valid existing image URL
        }
        return value && isValidFileType(value.name, 'image'); // New image file
      }
    )
    .test('is-valid-size-if-file', 'Max allowed size is 100KB', (value) => {
      if (!value) return true;
      if (typeof value === 'string') return true; // Skip size check for strings
      return value && value.size <= MAX_FILE_SIZE_IN_BYTE; // Check size for files
    }),
  // galleryImages: yup.mixed(),
  otherImages: yup.array().of(
    yup
      .mixed()
      .nullable()
      .test(
        'is-valid-type-or-string',
        'Not a valid image type or existing image string',
        (value) => {
          if (!value) return true;
          if (typeof value === 'string') {
            return value.trim().length > 0; // Valid existing image URL
          }
          return value && isValidFileType(value.name, 'image'); // New image file
        }
      )
      .test('is-valid-size-if-file', 'Max allowed size is 100KB', (value) => {
        if (!value) return true;
        if (typeof value === 'string') return true; // Skip size check for strings
        return value && value.size <= MAX_FILE_SIZE_IN_BYTE; // Check size for files
      })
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

// TODO: Must need remove before merge
function ImageUploader() {
  const { data } = useGetQuery(['file_list'], `/files/list`);

  const { mutate } = usePostMutation('/files');

  const { control, handleSubmit, reset } = useForm({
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

    mutate(formData);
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
                maxSizeInByteInMb={2}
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
                maxSizeInByteInMb={2}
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
                maxSizeInByteInMb={2}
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
                maxSizeInByteInMb={2}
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

