import * as yup from 'yup';
import { configs } from '../../../../tour/tour-configs/config';

export const defaultValues = {
  isActive: false,
  roomViewName: '',
  description: ''
};

export const schema = yup.object().shape({
  isActive: yup.boolean(),

  roomViewName: yup
    .string()
    .required('Room view name is required')
    .max(100, 'Name must be at most 100 characters'),
  description: yup
    .string()
    .required('Room view name is required')
    .max(255, 'Description must be at most 255 characters')
});
