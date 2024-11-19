import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useGetQuery, usePostMutation } from '../../shared/api/Mutations';
import { CustomInput } from '../../shared/hook-form-components';
import CustomFileUploader from '../../shared/components/custom-file-uploader/CustomFileUploader';
import { useEffect } from 'react';

export default function TestImageUpload() {
  return (
    <div>
      <ImageUploader />
    </div>
  );
}

const MAX_FILE_SIZE = 102400; // 100KB

const validFileExtensions = {
  image: ['jpg', 'gif', 'png', 'jpeg', 'svg', 'webp']
};

function isValidFileType(fileName, fileType) {
  return (
    fileName &&
    validFileExtensions[fileType].indexOf(
      fileName.split('.').pop().toLowerCase()
    ) > -1
  );
}

const testImageUploadFormSchema = yup.object({
  name: yup.string().required('Name is required'),
  // profileImage: yup.mixed(),
  profileImage: yup
    .mixed()
    .required('Required')
    .test(
      'is-valid-type-or-string',
      'Not a valid image type or existing image string',
      (value) => {
        if (typeof value === 'string') {
          return value.trim().length > 0; // Valid existing image URL
        }
        return value && isValidFileType(value.name, 'image'); // New image file
      }
    )
    .test('is-valid-size-if-file', 'Max allowed size is 100KB', (value) => {
      if (typeof value === 'string') return true; // Skip size check for strings
      return value && value.size <= MAX_FILE_SIZE; // Check size for files
    }),
  // galleryImages: yup.mixed(),
  galleryImages: yup
    .array()
    .of(
      yup
        .mixed()
        .test(
          'is-valid-type-or-string',
          'Not a valid image type or existing image string',
          (value) => {
            if (typeof value === 'string') {
              return value.trim().length > 0; // Valid existing image URL
            }
            return value && isValidFileType(value.name, 'image'); // New image file
          }
        )
        .test('is-valid-size-if-file', 'Max allowed size is 100KB', (value) => {
          if (typeof value === 'string') return true; // Skip size check for strings
          return value && value.size <= MAX_FILE_SIZE; // Check size for files
        })
    )
    .required('At least one image is required.')
    .min(1, 'At least one image is required.')
    .max(5, 'You can upload a maximum of 5 images.'),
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
      return value && value.size <= MAX_FILE_SIZE; // Check size for files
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
        return value && value.size <= MAX_FILE_SIZE; // Check size for files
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

// TODO: Must need remove before merge
function ImageUploader() {
  const { data } = useGetQuery(['file_list'], `/files/list`);

  const { mutate } = usePostMutation('/files');

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver(testImageUploadFormSchema),
    defaultValues: {}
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
                maxSizeInMb={2}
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
                maxSizeInMb={2}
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
                maxSizeInMb={2}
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
                maxSizeInMb={2}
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

