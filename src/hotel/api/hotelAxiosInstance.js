import { createAxiosInstance } from '../../shared/api/AxiosInstance';
import { HOTEL_BASE_URL } from './hotelApi';

const hotelBackEnd = createAxiosInstance(HOTEL_BASE_URL);

export default hotelBackEnd;
