const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const { app } = require('../server');

chai.use(chaiHttp);

const server = app;

suite('Functional Tests', function () {

    // suiteSetup(async function () {
    //     server = await startServer();
    // });

    // suiteTeardown(function () {
    //     server.close();
    // });

    test('Create an issue with every field: POST request to /api/issues/{project}', function (done) {
        chai.request(server)
            .post('/api/issues/apitest')
            .send({
                issue_title: 'Test Issue',
                issue_text: 'This is a test issue',
                created_by: 'John Doe',
                assigned_to: 'Jane Doe',
                status_text: 'In Progress'
            })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.issue_title, 'Test Issue');
                assert.equal(res.body.issue_text, 'This is a test issue');
                assert.equal(res.body.created_by, 'John Doe');
                assert.equal(res.body.assigned_to, 'Jane Doe');
                assert.equal(res.body.status_text, 'In Progress');
                done();
            });
    });

    test('Create an issue with only required fields: POST request to /api/issues/{project}', function (done) {
        chai.request(server)
            .post('/api/issues/test')
            .send({
                issue_title: 'Test Issue 2',
                issue_text: 'This is another test issue',
                created_by: 'John Doe'
            })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.issue_title, 'Test Issue 2');
                assert.equal(res.body.issue_text, 'This is another test issue');
                assert.equal(res.body.created_by, 'John Doe');
                assert.equal(res.body.assigned_to, '');
                assert.equal(res.body.status_text, '');
                done();
            });
    });

    test('Create an issue with missing required fields: POST request to /api/issues/{project}', function (done) {
        chai.request(server)
            .post('/api/issues/test')
            .send({
                issue_title: 'Test Issue 3'
            })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'required field(s) missing');
                done();
            });
    });

    test('View issues on a project: GET request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.isArray(res.body);
                done();
            });
    });

    test('View issues on a project with one filter: GET request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .query({ open: true })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.isArray(res.body);
                res.body.forEach(issue => {
                    assert.equal(issue.open, true);
                });
                done();
            });
    });

    test('View issues on a project with multiple filters: GET request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .query({ open: true, created_by: 'John Doe' })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.isArray(res.body);
                res.body.forEach(issue => {
                    assert.equal(issue.open, true);
                    assert.equal(issue.created_by, 'John Doe');
                });
                done();
            });
    });

    test('Update one field on an issue: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .end(function (err, res) {
                const issueId = res.body[0]._id;
                chai.request(server)
                    .put('/api/issues/test')
                    .send({
                        _id: issueId,
                        issue_text: 'Updated issue text'
                    })
                    .end(function (err, res) {
                        assert.equal(res.status, 200);
                        assert.equal(res.body.result, 'successfully updated');
                        assert.equal(res.body._id, issueId);
                        done();
                    });
            });
    });

    test('Update multiple fields on an issue: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .end(function (err, res) {
                const issueId = res.body[0]._id;
                chai.request(server)
                    .put('/api/issues/test')
                    .send({
                        _id: issueId,
                        issue_text: 'Updated issue text again',
                        assigned_to: 'New Assignee'
                    })
                    .end(function (err, res) {
                        assert.equal(res.status, 200);
                        assert.equal(res.body.result, 'successfully updated');
                        assert.equal(res.body._id, issueId);
                        done();
                    });
            });
    });


    test('Update an issue with missing _id: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/test')
            .send({
                issue_text: 'Updated issue text'
            })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'missing _id');
                done();
            });
    });

    test('Update an issue with no fields to update: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .end(function (err, res) {
                const issueId = res.body[0]._id;
                chai.request(server)
                    .put('/api/issues/test')
                    .send({
                        _id: issueId
                    })
                    .end(function (err, res) {
                        assert.equal(res.status, 200);
                        assert.equal(res.body.error, 'no update field(s) sent');
                        assert.equal(res.body._id, issueId);
                        done();
                    });
            });
    });

    test('Update an issue with an invalid _id: PUT request to /api/issues/{project}', function (done) {
        chai.request(server)
            .put('/api/issues/test')
            .send({
                _id: 'invalid_id',
                issue_text: 'Updated issue text'
            })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'could not update');
                assert.equal(res.body._id, 'invalid_id');
                done();
            });
    });


    test('Delete an issue: DELETE request to /api/issues/{project}', function (done) {
        chai.request(server)
            .get('/api/issues/test')
            .end(function (err, res) {
                const issueId = res.body[0]._id;
                chai.request(server)
                    .delete('/api/issues/test')
                    .send({
                        _id: issueId
                    })
                    .end(function (err, res) {
                        assert.equal(res.status, 200);
                        assert.equal(res.body.result, 'successfully deleted');
                        assert.equal(res.body._id, issueId);
                        done();
                    });
            });
    });

    test('Delete an issue with an invalid _id: DELETE request to /api/issues/{project}', function (done) {
        chai.request(server)
            .delete('/api/issues/test')
            .send({
                _id: 'invalid_id'
            })
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'could not delete');
                assert.equal(res.body._id, 'invalid_id');
                done();
            });
    });

    test('Delete an issue with missing _id: DELETE request to /api/issues/{project}', function (done) {
        chai.request(server)
            .delete('/api/issues/test')
            .send({})
            .end(function (err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.body.error, 'missing _id');
                done();
            });
    });

});