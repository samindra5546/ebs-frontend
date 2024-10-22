import { HOTEL_BASE_URL } from '../../constants/ServerEndpoints';
import { createAxiosInstance } from '../../shared/api/AxiosInstance';

const hotelBackEnd = createAxiosInstance(HOTEL_BASE_URL);

export default hotelBackEnd;
