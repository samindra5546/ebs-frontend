import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import { useNavigate } from 'react-router-dom';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';

// const vvbu = import.meta.env.VITE_VISA_BASE_URL;

const SortableCountry = ({ country, refetch }) => {
  const navigate = useNavigate();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: country.countryOrder,
    transition: {
      duration: 150, // milliseconds
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    transition,
    color: isOver ? 'blue' : undefined
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      // {...attributes}
      // {...listeners}
      className="">
      <td className="text-center" {...attributes} {...listeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
      </td>
      <td {...attributes} {...listeners}>
        {country.visaCountryName}
      </td>
      <td {...attributes} {...listeners}>
        {country.visaCountryCode}
      </td>
      <td {...attributes} {...listeners}>
        {country.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )}
      </td>
      <td>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/visa-country-list/create', {
                state: {
                  countryOrder: country?.countryOrder,
                  isActive: country?.isActive,
                  visaCountryName: country?.visaCountryName,
                  visaCountryCode: country?.visaCountryCode,
                  visaCountryId: country?.visaCountryId
                }
              });
            }}
          />

          <DeleteAction
            title="Visa Country"
            apiEndpoint={`/visaCountries`}
            id={country.visaCountryId}
            refetch={refetch}
          />
        </div>
      </td>
    </tr>
  );
};

export const VisaCountryDndComponent = () => {
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  console.log('🚀 ~ VisaCountryDndComponent ~ countries:', countries);

  const { refetch } = useGetQuery(
    ['visa_country_list'],
    `/visaCountries/list`,
    {
      onSuccess: function (result) {
        setCountries(result);
      }
    }
  );

  const { mutate, isLoading } = usePostMutation('visaCountries/reorder');

  // useEffect(() => {
  //   if (!data) return;
  //   setCountries(data);
  // }, [data]);

  const onDragEnd = (event) => {
    const { active, over } = event;
    if (active.id === over.id) {
      return;
    }

    // const activeObj = active?.data?.current?.sortable?.items?.find(
    //   (item) => item.countryOrder == active.id
    // );
    // const origId = activeObj?.visaCountryId;

    // const overObj = over?.data?.current?.sortable?.items?.find(
    //   (item) => item.countryOrder == over.id
    // );
    // const newCountryOrder = overObj?.countryOrder;

    // (async () => {
    //   await axios
    //     .put(
    //       `${vvbu}/visaCountries/reorder?id=${origId}&newCountryOrder=${newCountryOrder}`,
    //       {},
    //       {
    //         headers: {
    //           Authorization: `Bearer ${
    //             JSON.parse(localStorage.getItem('__tkn__sts')).__a__t
    //           }`
    //         }
    //       }
    //     )
    //     .then((response) => {
    //       console.log('response', response);
    //     })
    //     .catch((error) => {
    //       console.log(error);
    //     });
    // })();

    setCountries((countries) => {
      const oldIndex = countries.findIndex((c) => c.countryOrder === active.id);
      const newIndex = countries.findIndex((c) => c.countryOrder === over.id);
      return arrayMove(countries, oldIndex, newIndex);
    });
  };

  return (
    <>
      <Fragment>
        <PageTitle
          activeMenu={'Service Providing Country Setup  List'}
          motherMenu="Visa Service Configuration"
          pageContent={
            'Service Providing Country Setup  List : Visa Service Configuration'
          }
        />

        <div className="d-flex justify-content-end mb-4">
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/visa-country-list/create')}>
            {'Create'}
          </button>
        </div>

        <div>
          <div className="d-flex justify-content-end"></div>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <AppCardHeader title="Service Providing Country List" />

                <div className="card-body" style={{ paddingTop: '10px' }}>
                  <div className="custom-tour-table-container">
                    <Table className="primary-table-bordered table-bordered">
                      <thead className="thead-primary">
                        <tr>
                          <th
                            scope="col"
                            className="text-center"
                            style={{ width: '3%' }}>
                            Move
                          </th>
                          <th scope="col">Name</th>
                          <th scope="col">Country code</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        <DndContext
                          collisionDetection={closestCenter}
                          onDragEnd={onDragEnd}>
                          <SortableContext
                            items={countries}
                            strategy={verticalListSortingStrategy}>
                            {countries?.map((country) => (
                              <SortableCountry
                                key={country.countryOrder}
                                country={country}
                                refetch={refetch}
                              />
                            ))}
                          </SortableContext>
                        </DndContext>
                      </tbody>
                    </Table>
                  </div>

                  {countries?.length > 0 && (
                    <div className="d-flex justify-content-end mt-4">
                      <button
                        className="btn btn-secondary"
                        onClick={() => mutate({})}
                        disabled={isLoading}>
                        Submit
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Fragment>
    </>
  );
};

