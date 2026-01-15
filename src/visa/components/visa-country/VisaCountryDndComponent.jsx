import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useGetQuery, usePutMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { SortableCountry } from './SortableCountry';

export const VisaCountryDndComponent = () => {
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);

  const { refetch } = useGetQuery(
    ['visa_country_list'],
    `/visaCountries/list`,
    {
      onSuccess: function (result) {
        setCountries(result);
      }
    }
  );

  const { mutate, isLoading } = usePutMutation('visaCountries/reorder', {
    onSuccess: () => refetch()
  });

  const onDragEnd = (event) => {
    const { active, over } = event;
    if (active.id === over.id) {
      return;
    }

    setCountries((countries) => {
      const oldIndex = countries.findIndex((c) => c.countryOrder === active.id);
      const newIndex = countries.findIndex((c) => c.countryOrder === over.id);
      return arrayMove(countries, oldIndex, newIndex);
    });
  };

  function handleSave() {
    mutate({
      countryWiseOrders: countries?.map((country, index) => ({
        visaCountryId: country?.visaCountryId,
        countryOrder: index + 1
      }))
    });
  }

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
                          <th>SL</th>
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
                            {countries?.map((country, index) => (
                              <SortableCountry
                                key={country.countryOrder}
                                country={country}
                                refetch={refetch}
                                serialNo={index + 1}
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
                        onClick={() => handleSave()}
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

