'use strict';
const { ObjectId } = require('mongodb');

module.exports = function (app, db) {

  const issuesCollection = db.collection('issues');

  app.route('/api/issues/:project')

    .get(async function (req, res) {
      const project = req.params.project;
      const filters = { ...req.query };

      if (filters.open !== undefined) {
        filters.open = filters.open === 'true';
      }

      if (filters._id && ObjectId.isValid(filters._id)) {
        filters._id = new ObjectId(filters._id);
      }

      const issues = await issuesCollection
        .find({ project, ...filters })
        .toArray();

      res.json(issues);
    })

    .post(async function (req, res) {
      let project = req.params.project;
      let body = req.body;

      if (body.issue_title === undefined || body.issue_text === undefined || body.created_by === undefined) {
        return res.json({ error: 'required field(s) missing' });
      }

      body.assigned_to = body.assigned_to ?? "";
      body.status_text = body.status_text ?? "";

      const date = new Date();
      body.created_on = date;
      body.updated_on = date;

      body.open = true;

      const result = await issuesCollection
        .insertOne({ project, ...body })

      const issues = await issuesCollection
        .findOne({
          _id: result.insertedId
        })

      res.json(issues);
    })

    .put(async function (req, res) {
      let project = req.params.project;
      let _id = req.body._id;

      if (!_id)
        return res.json({ error: 'missing _id' });
      if (!ObjectId.isValid(_id)) {
        return res.json({ error: 'could not update', _id: _id });
      }

      const updateFields = Object.fromEntries(
        Object.entries(req.body).filter(([key]) => key !== '_id')
      );

      if (Object.keys(updateFields).length === 0) {
        return res.json({
          error: 'no update field(s) sent',
          _id: _id
        });
      }

      updateFields.updated_on = new Date();

      const result = await issuesCollection.updateOne(
        {
          _id: new ObjectId(_id),
          project
        },
        { $set: updateFields }
      );

      if (result.matchedCount === 0) {
        return res.json({ error: 'could not update', _id: _id });
      }

      res.json({ result: 'successfully updated', _id: _id });
    })

    .delete(async function (req, res) {
      let project = req.params.project;
      let _id = req.body._id;

      if (!_id)
        return res.json({ error: 'missing _id' });
      if (!ObjectId.isValid(_id)) {
        return res.json({ error: 'could not delete', _id: _id });
      }

      const result = await issuesCollection.deleteOne({
        _id: new ObjectId(_id),
        project
      });

      if (result.deletedCount === 0) {
        return res.json({ error: 'could not delete', _id: _id });
      }

      res.json({ result: 'successfully deleted', _id: _id });

    });

};
