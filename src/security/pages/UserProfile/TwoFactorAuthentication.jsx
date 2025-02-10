import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { AUTH_ADMIN_BASE_URL } from '../../../constants/ServerEndpoints';
import { useUserContext } from '../../../context/UserProvider';
import PasswordHideShow from '../../../flight/components/Common/PasswordHideShow';
import { handleNumberInput } from '../../../flight/helpers/utilities';
import { removeFirebaseServiceWorker } from '../../../utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../../../utilities/localStorage';
import useSecurityCreate from '../../hooks/useSecurityCreate';

const TwoFactorAuthentication = () => {
  const { userData } = useUserContext();
  const [confirmPasswordView, setConfirmPasswordView] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [qrCode] = useState(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABWQAAAVkAQAAAAB79iscAAALQ0lEQVR4nO3dYY7lNg4E4LnB3P+WucEmSPpFUpFSv02AtzvW5x+D7rYtlwiyqgjZmh//+YWO3378rxH8Nwe0YisTVBlOwLfUgfLyCZ8/eDCxlQmqDCfgW+pAefmEzx88mNjKBFWGE/AtdaC8fMLnDx5MbGWCKsMJ+JY6UF4+4fMHDya2MkGV4QR8Sx0oL5/w+YMHE1uZoMpwwuf59kceP/+64q/jz5++rvvjxLhkvjiGeg0w/tYN8DeUZbyAAa3YygRVhhPwLXWgvHwCD8YxcuNX9A7xxOXWr8cuY5bbxtTGiUBb51xGrjCgFVuZoMpwAr6lDpSXT+DBOEZu/J7eYe4OK4quO5wHiLNbAMt1MfIRBrRiKxNUGU7At9SB8vIJPBjHyI3f1jvE/d1aXTSG/TJdoBhoF/DQiq1MUGU4Ad9SB8rLJ/BgHCM3rneoTdLSfm2bqflvy9G3odHi1dXCf9pFQiu2MkGV4QR8Sx0oL5/Ag3GM3Pgv3zuUX8cy3WYaM9ot+O3SW10A/BfviEIrtjJBleEEfEsdKC+fwINxjNz4r947xNG9zPiJfyoMaMVWJqgynIBvqQPl5RN4MI6RG7+id+iO0SyWPnFZ7IuecJ79Bsp8W31Qf0ArtjJBleEEfEsdKC+fwINxjNz403uH80pe7OdRn12awDGruOS8jBgLgNCKrUxQZTgB31IHyssn8GAcIzd+Y++wPGd+WPR/Y7j6v7IFnm7Q/qhtKLRiKxNUGU7At9SB8vIJPBjHyI1f0TvMJxfIAaWAqj/Nk9zcUZCdPqKDVmxlgirDCfiWOlBePoEH4xi58Ut6hwp0+15lrPOVRbzlp26UbhpdvKAVW5mgynACvqUOlJdP4ME4Rm78xt7hjWdH/9e/Khkfx9UdScoKYsUNrdjKBFWGE/AtdaC8fAIPxjFy4/f0DoGsNHKxiHdaq+tf4Nx2hxGR7ls5aMVWJqgynIBvqQPl5RN4MI6RG7+gd5ifWLvIuder85ubwNEJjs5yzCCO094kTQigFVuZoMpwAr6lDpSXT+DBOEZu/Mm9w3hE3yKOY2nz4rZxyeEDtzrnDl65DlqxlQmqDCfgW+pAefkEHoxj5Maf3jt8uxdk+QZuuW2MHr1j8/pkgppHrtOFVmxlgirDCfiWOlBePoEH4xi58St6hzfavG6F7o2v3Lo3LMfR7X9S3uyEVmxlgirDCfiWOlBePoEH4xi58St6h82+IfFGZDmWfUjGrKIxHEC76c5n4/8Q+G5PFWjFViaoMpyAb6kD5eUTeDCOkRt/Su+w3Tiy/6ytm0aF1+1hMu6I7UtK0L5fi4RWbGWCKsMJ+JY6UF4+gQfjGLnxB/UO20cUFPFOZlw8RhlDdRtCbu4tsz/sqQKt2MoEVYYT8C11oLx8Ag/GMXLjj+odxkjlhgX39vO3rh0cAMqu/uc7YrMUaMVWJqgynIBvqQPl5RN4MI6RG7+ld4j2re8Jl16v3BEbR9YGsuCOO+rUoBVbmaDKcAK+pQ6Ul0/gwThGbvye3iEwzre+0HZvZ3ZvYm7bwfnsmHM90YQKWrGVCaoMJ+Bb6kB5+QQejGPkxp/cO2yX7mY8J2TbpbuuxywRqQO8uR8jtGIrE1QZTsC31IHy8gk8GMfIjT+qd5if80I2D1wnFJ1g6Rhj1S6GH9cNeHWm0IqtTFBlOAHfUgfKyyfwYBwjN35F71DuX/YS6f42ow3wAXT7JV1sITmO+BAOWrGVCaoMJ+Bb6kB5+QQejGPkxi/oHQq8Zcf90dzFT2P0Q/NZu81y7xi02xgFWrGVCaoMJ+Bb6kB5+QQejGPkxi/oHcqtFd5boy9HQfYaoNsOpdz75p4q0IqtTFBlOAHfUgfKyyfwYBwjN/6M3iEwfv1t6SLn6+rblPMd9brtvpQdsggGtGIrE1QZTsC31IHy8gk8GMfIjV/SO9S3JON9yW1TucXTvXA5X/wC2j+3PAhasZUJqgwn4FvqQHn5BB6MY+TGn907bDvBMWbdQrL0f7UD7QaNlzq390IrtjJBleEEfEsdKC+fwINxjNz4Pb1DeeFyNIFjGqfd+rsBtnGYo1Rj080eWrGVCaoMJ+Bb6kB5+QQejGPkxp/eO8wtXd1LpMNYTvx5cf2pfO8WS3cxaLdhJbRiKxNUGU7At9SB8vIJPBjHyI1f0DvMuGOk17MPv46p1XcoY+T57OvX7UIhtGIrE1QZTsC31IHy8gk8GMfIjV/WO8yDdPDqwIF2+7DubHmv8jV8tJzQiq1MUGU4Ad9SB8rLJ/BgHCM3fknvcO4JX78e1uq6S+pP83jLw+NEcwm0YisTVBlOwLfUgfLyCTwYx8iNP7l3mE8uGz3G/fM06n+b1jWfsSFkhOVr5G4uZb9JaMVWJqgynIBvqQPl5RN4MI6RG39y7zADXXZ2LM/p9ib5eZjzPMlAtsw5vp8bF0MrtjJBleEEfEsdKC+fwINxjNz4Zb1DjPTGfvyHty4D1DJKnAgEzeuY0IqtTFBlOAHfUgfKyyfwYBwjN/7k3iH6vzi61yID1HZr//7s5sXMbt0QWrGVCaoMJ+Bb6kB5+QQejGPkxq/oHeZOcMDrXq5czhYo3aLgKwT9FiQbeN/3vNCKrUxQZTgB31IHyssn8GAcIzf+0N5hXDuQxYkBoNl7P2fV/QcB8dMAv32fE1qxlQmqDCfgW+pAefkEHoxj5Mav6B0CT9821rNlR8n42/a1zXF039mV2EArtjJBleEEfEsdKC+fwINxjNz4k3uH7cBjuO6lyW4zknHEyNFtnj+saz6Tg1ZsZYIqwwn4ljpQXj6BB+MYufHH9w4F3ji7+dSt7DQSK36xMrg94mXN2k9CK7YyQZXhBHxLHSgvn8CDcYzc+NN7h3m4zUuT0UqOacSXb2WxLx47ghF94oJgjhK0YisTVBlOwLfUgfLyCTwYx8iNX9E7nNrBMkiH4vTVXJlGXR7sWs4VH7RiKxNUGU7At9SB8vIJPBjHyI0/uXfovmjrescYJJ4Y98asysTramH0rPu1SGjFViaoMpyAb6kD5eUTeDCOkRt/aO9Qt4EMFP2zK4DtTPsv6Wp/Wg5oxVYmqDKcgG+pA+XlE3gwjpEbf3bvsAW13vCC0k2oe1Wyi0O9eIA/4IZWbGWCKsMJ+JY6UF4+gQfjGLnxZ/cOBeN5wW4ZqcxguThOFKDxJd0CA1qxlQmqDCfgW+pAefkEHoxj5Mav6x2Wu7pP4uLicd12EW++pHaHMdR89vjWJbRiKxNUGU7At9SB8vIJPBjHyI0/rXfojnJXbDfy89D1lR5zTDxm+gUlZwCt2MoEVYYT8C11oLx8Ag/GMXLjl/UOh0ZuDFzub89Gy9n3mN0MTnOGVmxlgirDCfiWOlBePoEH4xi58ef3Dt9+whYYA0qMMvDEeHHicC+0YisTVBlOwLfUgfLyCTwYx8iN39c7vNnNTY1mLACWPvHw7Pp65zje6iKhFVuZoMpwAr6lDpSXT+DBOEZu/I7eoccT7WX3qdvyP6aVkU8PmgFBK7YyQZXhBHxLHSgvn8CDcYzc+M29Q2nz4mHj4ugTY8VvGSCG6hcAu7BAK7YyQZXhBHxLHSgvn8CDcYzc+AW9wxZ87NYfL03GUZC95hK/losXGNCKrUxQZTgB31IHyssn8GAcIzd+Xe8Qx9Lh9at7mzcn579tPoT7bmFvuRdasZUJqgwn4FvqQHn5BB6MY+TGr+gd/v8PaMVWJqgynIBvqQPl5RM+f/BgYisTVBlOwLfUgfLyCZ8/eDCxlQmqDCfgW+pAefmEzx88mNjKBFWGE/AtdaC8fMLnDx5MbGWCKsMJ+JY6UF4+4fMHDya2MkGV4QR826jD75fcjzWmZMwYAAAAAElFTkSuQmCC'
  );

  // schema
  const twoFactorSchema = yup
    .object()
    .shape({
      currentPassword: yup
        .string()
        .required('Please enter your current password.')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*[\]{}()?"\\,><':;|_~`=+-])[a-zA-Z\d!@#$%^&*[\]{}()?"\\,><':;|_~`=+-]{8,99}$/,
          'Must contain at least 8 Characters, 1 Uppercase, 1 Lowercase, 1 Special Character, and 1 Number'
        ),
      verificationCode: yup
        .string()
        .trim()
        .required('Please enter your verification code.')
        .min(6, 'Verification code must be at least 6 characters')
        .max(6, 'Verification code must be at most 6 characters')
    })
    .required();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(twoFactorSchema)
  });

  const { mutate: logoutMutation } = useMutation(
    ({ refreshToken, accessToken }) =>
      axios.post(
        `${AUTH_ADMIN_BASE_URL}/api/Login/UserLogout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
  );

  const logoutHandler = () => {
    logoutMutation({
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    });

    clearLocalStorage();
    removeFirebaseServiceWorker();
    queryClient.resetQueries();
    navigate('/login', { state: null });
  };

  // mutation
  const { mutate: changePasswordMutation, isLoading: isPasswordLoading } =
    useSecurityCreate({
      endpoint: '/api/User',
      onSuccess: () => {
        reset();
        logoutHandler();
      }
    });

  const handleFormSubmit = ({
    currentPassword = '',
    verificationCode = ''
  }) => {
    changePasswordMutation({
      secretKey: 'huBYVvjhvVYVUvytVC67476fv',
      currentPassword,
      verificationCode
    });
  };

  const currentPasswordValue = watch('currentPassword');

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Two Factor Authentication</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="row">
                <div className="col-xl-6">
                  <div className="form-group row">
                    <label
                      className="col-lg-4 col-form-label mt-1"
                      htmlFor="val-status">
                      Status
                    </label>
                    <div className="col-lg-6">
                      <p className="form-control border-0  fw-bold">
                        {userData?.isPasswordUpdatedByUser ? (
                          <span className="text-danger">Disabled</span>
                        ) : (
                          <span className="text-success">Enabled</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {userData?.isPasswordUpdatedByUser ? (
                    <div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-qrCode">
                          QR Code{' '}
                        </label>
                        <div className="col-lg-6">
                          <div className="d-flex align-items-center gap-2 position-relative">
                            {qrCode && (
                              <img
                                src={qrCode}
                                alt="QR Code"
                                className="p-0 m-0"
                                width={150}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                      {/* Current Password  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-currentPassword">
                          Current Password{' '}
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <div className="d-flex align-items-center gap-2 position-relative">
                            <input
                              type={!confirmPasswordView ? 'password' : 'text'}
                              className="form-control"
                              id="val-currentPassword"
                              name="val-currentPassword"
                              placeholder="Enter Current Password"
                              {...register('currentPassword')}
                            />

                            <PasswordHideShow
                              value={currentPasswordValue}
                              state={confirmPasswordView}
                              setState={setConfirmPasswordView}
                            />
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.currentPassword?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Virification COde  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-verificationCode">
                          Verification Code{' '}
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <div className="d-flex align-items-center gap-2 position-relative">
                            <input
                              type="text"
                              onKeyDown={handleNumberInput}
                              className="form-control"
                              id="val-verificationCode"
                              name="val-verificationCode"
                              placeholder="Enter Verification Code"
                              {...register('verificationCode')}
                            />
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.verificationCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* form submit actions */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={
                              isPasswordLoading ||
                              Object.keys(errors).length > 0
                            }>
                            {isPasswordLoading
                              ? 'Please wait'
                              : 'Register with two-factor app'}
                          </button>
                          <button
                            type="button"
                            onClick={() => reset()}
                            className="btn btn-danger">
                            Clear
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-8 ms-auto d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-primary ms-2"
                          disabled={
                            isPasswordLoading || Object.keys(errors).length > 0
                          }>
                          Manage two-factor authentication
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoFactorAuthentication;

