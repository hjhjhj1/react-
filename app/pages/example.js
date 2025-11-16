import React, { Component } from 'react'
// import PropTypes from 'prop-types'
import { } from 'antd'
import AdvancedTable from '@components/tableList/AdvancedTable'
// import {connect} from 'react-redux'
// import {} from '@actions/xxx'

// @connect((storeState)=>({}))

export default class app extends Component {
  static defaultProps={
  }

  static propTypes = {
  }

  constructor(props) {
    super(props)
    this.state = {}
  }

  componentDidMount() {}

  // #region vscode 1.17的收缩代码块功能  业务代码


  // #endregion

  render() {
    return (
      <div className="page">
        <h1>高级表格组件示例</h1>
        <AdvancedTable />
      </div>
    )
  }
}
