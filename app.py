from flask import Flask, request, jsonify, send_from_directory, send_file
import openpyxl
import os
import json
from datetime import datetime
from io import BytesIO
from collections import OrderedDict

app = Flask(__name__, static_folder='.', static_url_path='')

# Store data in memory instead of a file
survey_data = OrderedDict()
current_id = 1

# API Endpoints
@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_file(path):
    return send_from_directory('.', path)

# Download survey data endpoint - creates Excel file on demand
@app.route('/api/download-survey-data')
def download_survey_data():
    try:
        # Create Excel file in memory
        wb = openpyxl.Workbook()
        ws = wb.active
        
        # Define headers
        headers = [
            'Farm ID', 'Enumerator', 'Date', 'Emirate', 'Region', 
            'City', 'Farm Name', 'Farm Code', 'Coordinates', 'Coord East', 
            'Coord North', 'Farm Type', 'Manager Type', 
            # Section B columns
            'Farm Name', 'Farmer Name', 'Relationship to HH', 'Age', 'Gender', 'Marital Status',
            'HH Gender', 'HH Education', 'Farmer Education', 'Family Size',
            'Income Earners', 'Main Occupation', 'Farm Income Share',
            # Section C columns
            'Total Area', 'Cultivation Share (%)','Farm type','Area Unit',
            'Crop Production Data', 'Farm Inputs Data', 'Production Sold (%)',
            # Section D columns
            'Irrigation Data',
            # Section E columns
            'Water Management Data',
            # Section F columns
            'Environment Data',
            # Section G columns
            'Awareness Data'
        ]
        ws.append(headers)
        
        # Add all survey data to the worksheet
        for farm_id, data in survey_data.items():
            row = [
                data.get('farmId'), data.get('enumerator'), data.get('date'),
                data.get('emirate'), data.get('region'), data.get('city'),
                data.get('farmName'), data.get('farmCode'), data.get('coordinates'),
                data.get('coordEast'), data.get('coordNorth'), data.get('farmType'),
                data.get('managerType'),
                # Section B data
                data.get('sectionB', {}).get('farmName', ''),
                data.get('sectionB', {}).get('farmerName', ''),
                data.get('sectionB', {}).get('relationship', ''),
                data.get('sectionB', {}).get('age', ''),
                data.get('sectionB', {}).get('gender', ''),
                data.get('sectionB', {}).get('maritalStatus', ''),
                data.get('sectionB', {}).get('hhGender', ''),
                data.get('sectionB', {}).get('hhEducation', ''),
                data.get('sectionB', {}).get('farmerEducation', ''),
                data.get('sectionB', {}).get('familySize', ''),
                data.get('sectionB', {}).get('incomeEarners', ''),
                data.get('sectionB', {}).get('mainOccupation', ''),
                data.get('sectionB', {}).get('farmIncomeShare', ''),
                # Section C data
                data.get('sectionC', {}).get('totalArea', ''),
                data.get('sectionC', {}).get('cultivationShare', ''),
                data.get('sectionC', {}).get('farmType', ''),
                data.get('sectionC', {}).get('areaUnit', ''),
                json.dumps(data.get('sectionC', {}).get('cropProduction', [])),
                json.dumps(data.get('sectionC', {}).get('farmInputs', {})),
                data.get('sectionC', {}).get('productionSold', ''),
                # Section D data
                json.dumps(data.get('sectionD', {}).get('irrigationData', {})),
                # Section E data
                json.dumps(data.get('sectionE', {}).get('waterManagementData', {})),
                # Section F data
                json.dumps(data.get('sectionF', {}).get('environmentData', {})),
                # Section G data
                json.dumps(data.get('sectionG', {}).get('awarenessData', {}))
            ]
            ws.append(row)
        
        # Save to memory
        memory_file = BytesIO()
        wb.save(memory_file)
        memory_file.seek(0)
        
        # Send the file with appropriate headers
        return send_file(
            memory_file,
            as_attachment=True,
            download_name=f"survey_data_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx",
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/surveys', methods=['GET'])
def get_surveys():
    try:
        surveys = []
        for farm_id, data in survey_data.items():
            surveys.append({
                'farmId': data.get('farmId'),
                'enumerator': data.get('enumerator'),
                'date': data.get('date'),
                'emirate': data.get('emirate'),
                'region': data.get('region'),
                'city': data.get('city'),
                'farmName': data.get('farmName'),
                'farmCode': data.get('farmCode'),
                'coordinates': data.get('coordinates'),
                'farmType': data.get('farmType'),
                'managerType': data.get('managerType')
            })
        return jsonify(surveys)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>', methods=['GET'])
def get_survey(farmId):
    try:
        if farmId in survey_data:
            return jsonify(survey_data[farmId])
        return jsonify({'error': 'Not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey', methods=['POST'])
def add_survey():
    try:
        global current_id
        data = request.json
        
        # Generate a unique farm ID if not provided
        if 'farmId' not in data or not data['farmId']:
            data['farmId'] = str(current_id)
            current_id += 1
        
        farm_id = data['farmId']
        
        # Store the basic survey data
        survey_data[farm_id] = {
            'farmId': farm_id,
            'enumerator': data.get('enumerator'),
            'date': data.get('date'),
            'emirate': data.get('emirate'),
            'region': data.get('region'),
            'city': data.get('city'),
            'farmName': data.get('farmName'),
            'farmCode': data.get('farmCode'),
            'coordinates': data.get('coordinates'),
            'coordEast': data.get('coordEast'),
            'coordNorth': data.get('coordNorth'),
            'farmType': data.get('farmType'),
            'managerType': data.get('managerType')
        }
        
        return jsonify({'success': True, 'farmId': farm_id})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>', methods=['PUT'])
def update_survey(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Update the survey data
        survey_data[farmId].update({
            'enumerator': data.get('enumerator', survey_data[farmId].get('enumerator')),
            'date': data.get('date', survey_data[farmId].get('date')),
            'emirate': data.get('emirate', survey_data[farmId].get('emirate')),
            'region': data.get('region', survey_data[farmId].get('region')),
            'city': data.get('city', survey_data[farmId].get('city')),
            'farmName': data.get('farmName', survey_data[farmId].get('farmName')),
            'farmCode': data.get('farmCode', survey_data[farmId].get('farmCode')),
            'coordinates': data.get('coordinates', survey_data[farmId].get('coordinates')),
            'coordEast': data.get('coordEast', survey_data[farmId].get('coordEast')),
            'coordNorth': data.get('coordNorth', survey_data[farmId].get('coordNorth')),
            'farmType': data.get('farmType', survey_data[farmId].get('farmType')),
            'managerType': data.get('managerType', survey_data[farmId].get('managerType'))
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>/sectionB', methods=['POST'])
def add_section_b(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Initialize sectionB if it doesn't exist
        if 'sectionB' not in survey_data[farmId]:
            survey_data[farmId]['sectionB'] = {}
            
        # Update sectionB data
        survey_data[farmId]['sectionB'].update({
            'farmName': data.get('farmName'),
            'farmerName': data.get('farmerName'),
            'relationship': data.get('relationship'),
            'age': data.get('age'),
            'gender': data.get('gender'),
            'maritalStatus': data.get('maritalStatus'),
            'hhGender': data.get('hhGender'),
            'hhEducation': data.get('hhEducation'),
            'farmerEducation': data.get('farmerEducation'),
            'familySize': data.get('familySize'),
            'incomeEarners': data.get('incomeEarners'),
            'mainOccupation': data.get('mainOccupation'),
            'farmIncomeShare': data.get('farmIncomeShare')
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>/sectionC', methods=['POST'])
def add_section_c(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Initialize sectionC if it doesn't exist
        if 'sectionC' not in survey_data[farmId]:
            survey_data[farmId]['sectionC'] = {}
            
        # Update sectionC data
        survey_data[farmId]['sectionC'].update({
            'totalArea': data.get('totalArea'),
            'cultivationShare': data.get('cultivationShare'),
            'farmType': data.get('farmType'),
            'areaUnit': data.get('areaUnit'),
            'cropProduction': data.get('cropProduction', []),
            'farmInputs': data.get('farmInputs', {}),
            'productionSold': data.get('productionSold')
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>/sectionD', methods=['POST'])
def add_section_d(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Initialize sectionD if it doesn't exist
        if 'sectionD' not in survey_data[farmId]:
            survey_data[farmId]['sectionD'] = {}
            
        # Update sectionD data
        survey_data[farmId]['sectionD'].update({
            'irrigationData': data.get('irrigationData', {})
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>/sectionE', methods=['POST'])
def add_section_e(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Initialize sectionE if it doesn't exist
        if 'sectionE' not in survey_data[farmId]:
            survey_data[farmId]['sectionE'] = {}
            
        # Update sectionE data
        survey_data[farmId]['sectionE'].update({
            'waterManagementData': data.get('waterManagementData', data)
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>/sectionF', methods=['POST'])
def add_section_f(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Initialize sectionF if it doesn't exist
        if 'sectionF' not in survey_data[farmId]:
            survey_data[farmId]['sectionF'] = {}
            
        # Update sectionF data
        survey_data[farmId]['sectionF'].update({
            'environmentData': data.get('environmentData', data)
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/survey/<farmId>/sectionG', methods=['POST'])
def add_section_g(farmId):
    try:
        if farmId not in survey_data:
            return jsonify({'error': 'Not found'}), 404
            
        data = request.json
        
        # Initialize sectionG if it doesn't exist
        if 'sectionG' not in survey_data[farmId]:
            survey_data[farmId]['sectionG'] = {}
            
        # Update sectionG data
        survey_data[farmId]['sectionG'].update({
            'awarenessData': data.get('awarenessData', data)
        })
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)