import * as yup from 'yup';

export const photoSetupDefaultValues = {
  photoCategoryList: [],
  roomTypeList: []
};

export const photoSetupFormSchema = yup.object().shape({
  photoCategoryList: yup.array().of(yup.number()),
  roomTypeList: yup.array().of(yup.number())
});
